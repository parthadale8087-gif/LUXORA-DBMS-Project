-- =================================================================
-- LUXORA: Luxury Watch Booking & Management System
-- Stored Procedures (MySQL 8.0+)
-- =================================================================

USE `luxora_db`;

DROP PROCEDURE IF EXISTS `book_luxury_watch`;
DROP PROCEDURE IF EXISTS `cancel_watch_booking`;
DROP PROCEDURE IF EXISTS `get_customer_booking_history`;
DROP PROCEDURE IF EXISTS `generate_monthly_revenue`;
DROP PROCEDURE IF EXISTS `get_inventory_summary`;

DELIMITER $$

-- -------------------------------------------------------------
-- 1. PROCEDURE: book_luxury_watch
-- Reserves or books an available luxury watch using row-level locking
-- -------------------------------------------------------------
CREATE PROCEDURE `book_luxury_watch`(
    IN p_customer_id INT,
    IN p_watch_id INT,
    IN p_boutique_id INT,
    IN p_booking_date DATE,
    IN p_preferred_time TIME,
    IN p_booking_type VARCHAR(20),
    IN p_special_instructions TEXT,
    OUT p_booking_reference VARCHAR(50),
    OUT p_booking_id INT,
    OUT p_status VARCHAR(20),
    OUT p_message VARCHAR(255)
)
proc_block: BEGIN
    DECLARE v_watch_active INT DEFAULT 0;
    DECLARE v_available_inv_id INT DEFAULT NULL;
    DECLARE v_current_year INT;
    DECLARE v_next_seq INT DEFAULT 1;
    DECLARE v_new_reference VARCHAR(50);

    -- Declare error handler
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SET p_booking_reference = NULL;
        SET p_booking_id = NULL;
        SET p_status = 'failed';
        SET p_message = 'An unexpected database error occurred during booking.';
    END;

    START TRANSACTION;

    -- Step 1: Verify customer profile exists
    IF NOT EXISTS (SELECT 1 FROM `customer_profiles` WHERE `id` = p_customer_id) THEN
        ROLLBACK;
        SET p_status = 'error';
        SET p_message = 'Customer profile does not exist.';
        LEAVE proc_block;
    END IF;

    -- Step 2: Verify watch exists and is active
    SELECT COUNT(*) INTO v_watch_active 
    FROM `watches` 
    WHERE `id` = p_watch_id AND `status` = 'active';

    IF v_watch_active = 0 THEN
        ROLLBACK;
        SET p_status = 'error';
        SET p_message = 'Watch is inactive or does not exist.';
        LEAVE proc_block;
    END IF;

    -- Step 3: Check and lock an available physical inventory unit in the requested boutique
    SELECT `id` INTO v_available_inv_id
    FROM `inventory`
    WHERE `watch_id` = p_watch_id 
      AND `boutique_id` = p_boutique_id 
      AND `status` = 'available'
    ORDER BY `id` ASC
    LIMIT 1
    FOR UPDATE;

    -- If no unit in specified boutique, try any available unit across all boutiques
    IF v_available_inv_id IS NULL THEN
        SELECT `id` INTO v_available_inv_id
        FROM `inventory`
        WHERE `watch_id` = p_watch_id 
          AND `status` = 'available'
        ORDER BY `id` ASC
        LIMIT 1
        FOR UPDATE;
    END IF;

    -- For reservation type, a physical unit MUST be available
    IF p_booking_type = 'reservation' AND v_available_inv_id IS NULL THEN
        ROLLBACK;
        SET p_status = 'unavailable';
        SET p_message = 'No physical watch units are currently available for reservation.';
        LEAVE proc_block;
    END IF;

    -- Step 4: Generate unique reference LUX-YYYY-XXXXX
    SET v_current_year = YEAR(CURDATE());
    SELECT COALESCE(MAX(id), 0) + 1 INTO v_next_seq FROM `bookings`;
    SET v_new_reference = CONCAT('LUX-', v_current_year, '-', LPAD(v_next_seq, 5, '0'));

    -- Ensure uniqueness in case of race condition
    WHILE EXISTS (SELECT 1 FROM `bookings` WHERE `booking_reference` = v_new_reference) DO
        SET v_next_seq = v_next_seq + 1;
        SET v_new_reference = CONCAT('LUX-', v_current_year, '-', LPAD(v_next_seq, 5, '0'));
    END WHILE;

    -- Step 5: Insert booking record
    INSERT INTO `bookings` (
        `booking_reference`,
        `customer_id`,
        `watch_id`,
        `inventory_id`,
        `boutique_id`,
        `booking_date`,
        `preferred_time`,
        `booking_type`,
        `status`,
        `special_instructions`
    ) VALUES (
        v_new_reference,
        p_customer_id,
        p_watch_id,
        v_available_inv_id,
        p_boutique_id,
        p_booking_date,
        p_preferred_time,
        p_booking_type,
        'pending',
        p_special_instructions
    );

    SET p_booking_id = LAST_INSERT_ID();
    SET p_booking_reference = v_new_reference;
    SET p_status = 'success';
    SET p_message = 'Booking created successfully.';

    COMMIT;
END proc_block$$

-- -------------------------------------------------------------
-- 2. PROCEDURE: cancel_watch_booking
-- Cancels an existing booking and restores reserved inventory
-- -------------------------------------------------------------
CREATE PROCEDURE `cancel_watch_booking`(
    IN p_booking_id INT,
    IN p_customer_id INT,
    IN p_reason TEXT,
    OUT p_success BOOLEAN,
    OUT p_message VARCHAR(255)
)
proc_block: BEGIN
    DECLARE v_current_status VARCHAR(20);
    DECLARE v_booking_cust_id INT;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SET p_success = FALSE;
        SET p_message = 'Database error occurred during booking cancellation.';
    END;

    START TRANSACTION;

    -- Fetch and lock booking
    SELECT `status`, `customer_id` INTO v_current_status, v_booking_cust_id
    FROM `bookings`
    WHERE `id` = p_booking_id
    FOR UPDATE;

    IF v_current_status IS NULL THEN
        ROLLBACK;
        SET p_success = FALSE;
        SET p_message = 'Booking record not found.';
        LEAVE proc_block;
    END IF;

    -- Verify customer ownership if customer_id provided (NULL means admin/staff)
    IF p_customer_id IS NOT NULL AND v_booking_cust_id != p_customer_id THEN
        ROLLBACK;
        SET p_success = FALSE;
        SET p_message = 'Unauthorized: You can only cancel your own bookings.';
        LEAVE proc_block;
    END IF;

    -- Check if eligible for cancellation
    IF v_current_status IN ('cancelled', 'completed', 'rejected') THEN
        ROLLBACK;
        SET p_success = FALSE;
        SET p_message = CONCAT('Cannot cancel a booking that is already ', v_current_status, '.');
        LEAVE proc_block;
    END IF;

    -- Update booking status to cancelled
    UPDATE `bookings`
    SET `status` = 'cancelled',
        `cancellation_reason` = p_reason
    WHERE `id` = p_booking_id;

    SET p_success = TRUE;
    SET p_message = 'Booking cancelled successfully and any reserved inventory released.';

    COMMIT;
END proc_block$$

-- -------------------------------------------------------------
-- 3. PROCEDURE: get_customer_booking_history
-- -------------------------------------------------------------
CREATE PROCEDURE `get_customer_booking_history`(
    IN p_customer_id INT
)
BEGIN
    SELECT 
        booking_id,
        booking_reference,
        customer_id,
        customer_name,
        watch_id,
        model_name,
        reference_number,
        price,
        primary_image_url,
        brand_name,
        boutique_name,
        boutique_city,
        booking_date,
        preferred_time,
        booking_type,
        booking_status,
        special_instructions,
        cancellation_reason,
        created_at
    FROM `customer_booking_history_view`
    WHERE `customer_id` = p_customer_id
    ORDER BY `created_at` DESC;
END$$

-- -------------------------------------------------------------
-- 4. PROCEDURE: generate_monthly_revenue
-- -------------------------------------------------------------
CREATE PROCEDURE `generate_monthly_revenue`(
    IN p_year INT,
    IN p_month INT
)
BEGIN
    SELECT 
        YEAR(payment_date) AS `year`,
        MONTH(payment_date) AS `month`,
        DATE_FORMAT(payment_date, '%M %Y') AS `month_label`,
        COUNT(id) AS `total_payments`,
        COALESCE(SUM(amount), 0) AS `gross_revenue`,
        COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN amount ELSE 0 END), 0) AS `settled_revenue`,
        COALESCE(SUM(CASE WHEN payment_method = 'card' AND payment_status = 'paid' THEN amount ELSE 0 END), 0) AS `card_settled`,
        COALESCE(SUM(CASE WHEN payment_method = 'bank_transfer' AND payment_status = 'paid' THEN amount ELSE 0 END), 0) AS `bank_transfer_settled`,
        COALESCE(SUM(CASE WHEN payment_method = 'upi' AND payment_status = 'paid' THEN amount ELSE 0 END), 0) AS `upi_settled`,
        COALESCE(SUM(CASE WHEN payment_method = 'cash' AND payment_status = 'paid' THEN amount ELSE 0 END), 0) AS `cash_settled`,
        COALESCE(AVG(CASE WHEN payment_status = 'paid' THEN amount END), 0) AS `average_ticket_size`
    FROM `payments`
    WHERE (p_year IS NULL OR YEAR(payment_date) = p_year)
      AND (p_month IS NULL OR MONTH(payment_date) = p_month)
    GROUP BY YEAR(payment_date), MONTH(payment_date), DATE_FORMAT(payment_date, '%M %Y')
    ORDER BY `year` DESC, `month` DESC;
END$$

-- -------------------------------------------------------------
-- 5. PROCEDURE: get_inventory_summary
-- -------------------------------------------------------------
CREATE PROCEDURE `get_inventory_summary`(
    IN p_boutique_id INT
)
BEGIN
    SELECT 
        b.name AS brand_name,
        c.name AS category_name,
        w.model_name,
        w.reference_number,
        w.price,
        bt.name AS boutique_name,
        COUNT(inv.id) AS total_physical_units,
        SUM(CASE WHEN inv.status = 'available' THEN 1 ELSE 0 END) AS available_units,
        SUM(CASE WHEN inv.status = 'reserved' THEN 1 ELSE 0 END) AS reserved_units,
        SUM(CASE WHEN inv.status = 'sold' THEN 1 ELSE 0 END) AS sold_units,
        SUM(CASE WHEN inv.status = 'maintenance' THEN 1 ELSE 0 END) AS maintenance_units
    FROM `watches` w
    INNER JOIN `brands` b ON w.brand_id = b.id
    INNER JOIN `watch_categories` c ON w.category_id = c.id
    LEFT JOIN `inventory` inv ON w.id = inv.watch_id
    LEFT JOIN `boutiques` bt ON inv.boutique_id = bt.id
    WHERE (p_boutique_id IS NULL OR bt.id = p_boutique_id)
    GROUP BY b.name, c.name, w.model_name, w.reference_number, w.price, bt.name
    ORDER BY b.name ASC, w.model_name ASC;
END$$

DELIMITER ;
