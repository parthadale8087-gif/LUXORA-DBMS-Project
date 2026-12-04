-- =================================================================
-- LUXORA: Luxury Watch Booking & Management System
-- SQL Triggers (MySQL 8.0+)
-- =================================================================

USE `luxora_db`;

DROP TRIGGER IF EXISTS `trg_bookings_after_insert`;
DROP TRIGGER IF EXISTS `trg_bookings_after_update`;
DROP TRIGGER IF EXISTS `trg_inventory_after_insert`;
DROP TRIGGER IF EXISTS `trg_inventory_after_update`;

DELIMITER $$

-- -------------------------------------------------------------
-- 1. Trigger: Record initial booking creation in history
-- -------------------------------------------------------------
CREATE TRIGGER `trg_bookings_after_insert`
AFTER INSERT ON `bookings`
FOR EACH ROW
BEGIN
    INSERT INTO `booking_status_history` (
        `booking_id`,
        `old_status`,
        `new_status`,
        `changed_by_user_id`,
        `comment`
    ) VALUES (
        NEW.id,
        NULL,
        NEW.status,
        NULL,
        CONCAT('Initial booking created with reference ', NEW.booking_reference)
    );
END$$

-- -------------------------------------------------------------
-- 2. Trigger: Record booking status changes & manage inventory reservation
-- -------------------------------------------------------------
CREATE TRIGGER `trg_bookings_after_update`
AFTER UPDATE ON `bookings`
FOR EACH ROW
BEGIN
    -- Only trigger when status actually changes
    IF OLD.status != NEW.status THEN
        -- Record to booking_status_history
        INSERT INTO `booking_status_history` (
            `booking_id`,
            `old_status`,
            `new_status`,
            `changed_by_user_id`,
            `comment`
        ) VALUES (
            NEW.id,
            OLD.status,
            NEW.status,
            NULL,
            CASE 
                WHEN NEW.status = 'confirmed' THEN 'Booking confirmed. Watch unit reserved.'
                WHEN NEW.status = 'rejected' THEN 'Booking rejected by management.'
                WHEN NEW.status = 'cancelled' THEN CONCAT('Booking cancelled. Reason: ', COALESCE(NEW.cancellation_reason, 'Customer cancellation'))
                WHEN NEW.status = 'completed' THEN 'Booking completed. In-store viewing/handover fulfilled.'
                ELSE CONCAT('Status transitioned from ', OLD.status, ' to ', NEW.status)
            END
        );

        -- If confirmed and physical inventory unit assigned, transition inventory to 'reserved'
        IF NEW.status = 'confirmed' AND NEW.inventory_id IS NOT NULL THEN
            UPDATE `inventory`
            SET `status` = 'reserved'
            WHERE `id` = NEW.inventory_id AND `status` = 'available';
        END IF;

        -- If previously confirmed and now cancelled or rejected, release inventory back to 'available'
        IF (NEW.status = 'cancelled' OR NEW.status = 'rejected') 
           AND OLD.status = 'confirmed' 
           AND NEW.inventory_id IS NOT NULL THEN
            UPDATE `inventory`
            SET `status` = 'available'
            WHERE `id` = NEW.inventory_id AND `status` = 'reserved';
        END IF;
    END IF;
END$$

-- -------------------------------------------------------------
-- 3. Trigger: Log inventory acquisition on new stock insert
-- -------------------------------------------------------------
CREATE TRIGGER `trg_inventory_after_insert`
AFTER INSERT ON `inventory`
FOR EACH ROW
BEGIN
    INSERT INTO `inventory_transactions` (
        `inventory_id`,
        `watch_id`,
        `boutique_id`,
        `transaction_type`,
        `reference_type`,
        `reference_id`,
        `notes`
    ) VALUES (
        NEW.id,
        NEW.watch_id,
        NEW.boutique_id,
        'acquisition',
        'manual',
        NULL,
        CONCAT('Initial physical inventory unit #', NEW.serial_number, ' acquired into boutique.')
    );
END$$

-- -------------------------------------------------------------
-- 4. Trigger: Record all physical inventory status movements
-- -------------------------------------------------------------
CREATE TRIGGER `trg_inventory_after_update`
AFTER UPDATE ON `inventory`
FOR EACH ROW
BEGIN
    IF OLD.status != NEW.status THEN
        INSERT INTO `inventory_transactions` (
            `inventory_id`,
            `watch_id`,
            `boutique_id`,
            `transaction_type`,
            `reference_type`,
            `reference_id`,
            `notes`
        ) VALUES (
            NEW.id,
            NEW.watch_id,
            NEW.boutique_id,
            CASE 
                WHEN NEW.status = 'reserved' THEN 'reserved'
                WHEN NEW.status = 'sold' THEN 'sold'
                WHEN NEW.status = 'maintenance' THEN 'maintenance_in'
                WHEN NEW.status = 'available' AND OLD.status = 'maintenance' THEN 'maintenance_out'
                WHEN NEW.status = 'available' AND OLD.status = 'reserved' THEN 'returned'
                ELSE 'adjustment'
            END,
            'manual',
            NULL,
            CONCAT('Inventory serial #', NEW.serial_number, ' changed status from ', OLD.status, ' to ', NEW.status)
        );
    END IF;
END$$

DELIMITER ;
