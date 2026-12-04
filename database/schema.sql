-- =================================================================
-- LUXORA: Luxury Watch Booking & Management System
-- Database Schema Definition (MySQL 8.0+)
-- Database: luxora_db
-- =================================================================

CREATE DATABASE IF NOT EXISTS `luxora_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `luxora_db`;

-- Disable foreign key checks for clean recreation
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `notifications`;
DROP TABLE IF EXISTS `watch_service_history`;
DROP TABLE IF EXISTS `watch_certificates`;
DROP TABLE IF EXISTS `inventory_transactions`;
DROP TABLE IF EXISTS `payments`;
DROP TABLE IF EXISTS `order_items`;
DROP TABLE IF EXISTS `orders`;
DROP TABLE IF EXISTS `wishlist_items`;
DROP TABLE IF EXISTS `wishlists`;
DROP TABLE IF EXISTS `appointments`;
DROP TABLE IF EXISTS `booking_status_history`;
DROP TABLE IF EXISTS `bookings`;
DROP TABLE IF EXISTS `inventory`;
DROP TABLE IF EXISTS `boutiques`;
DROP TABLE IF EXISTS `watch_images`;
DROP TABLE IF EXISTS `watches`;
DROP TABLE IF EXISTS `watch_categories`;
DROP TABLE IF EXISTS `brands`;
DROP TABLE IF EXISTS `staff`;
DROP TABLE IF EXISTS `customer_profiles`;
DROP TABLE IF EXISTS `users`;

SET FOREIGN_KEY_CHECKS = 1;

-- -------------------------------------------------------------
-- 1. USERS TABLE
-- -------------------------------------------------------------
CREATE TABLE `users` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `email` VARCHAR(255) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('customer', 'admin', 'staff') NOT NULL DEFAULT 'customer',
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`),
  INDEX `idx_users_role` (`role`),
  INDEX `idx_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 2. CUSTOMER PROFILES TABLE
-- -------------------------------------------------------------
CREATE TABLE `customer_profiles` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `full_name` VARCHAR(150) NOT NULL,
  `phone` VARCHAR(30) NOT NULL,
  `address` VARCHAR(255) NOT NULL,
  `city` VARCHAR(100) NOT NULL,
  `state` VARCHAR(100) NOT NULL,
  `pin_code` VARCHAR(20) NOT NULL,
  `preferred_boutique_id` INT NULL,
  `avatar_url` VARCHAR(500) NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_customer_user` (`user_id`),
  INDEX `idx_customer_city` (`city`),
  CONSTRAINT `fk_customer_user` FOREIGN KEY (`user_id`) 
    REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 3. BOUTIQUES TABLE
-- -------------------------------------------------------------
CREATE TABLE `boutiques` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(150) NOT NULL,
  `code` VARCHAR(50) NOT NULL,
  `address` VARCHAR(255) NOT NULL,
  `city` VARCHAR(100) NOT NULL,
  `state` VARCHAR(100) NOT NULL,
  `country` VARCHAR(100) NOT NULL DEFAULT 'United States',
  `postal_code` VARCHAR(20) NOT NULL,
  `phone` VARCHAR(30) NOT NULL,
  `email` VARCHAR(100) NOT NULL,
  `opening_hours` VARCHAR(100) NOT NULL DEFAULT 'Mon-Sat: 10:00 AM - 7:00 PM',
  `image_url` VARCHAR(500) NULL,
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_boutiques_code` (`code`),
  INDEX `idx_boutiques_city` (`city`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add foreign key constraint to customer_profiles for preferred_boutique_id
ALTER TABLE `customer_profiles`
  ADD CONSTRAINT `fk_customer_boutique` FOREIGN KEY (`preferred_boutique_id`)
    REFERENCES `boutiques` (`id`) ON DELETE SET NULL;

-- -------------------------------------------------------------
-- 4. STAFF TABLE
-- -------------------------------------------------------------
CREATE TABLE `staff` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `full_name` VARCHAR(150) NOT NULL,
  `employee_code` VARCHAR(50) NOT NULL,
  `phone` VARCHAR(30) NOT NULL,
  `boutique_id` INT NOT NULL,
  `designation` VARCHAR(100) NOT NULL DEFAULT 'Horological Specialist',
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_staff_user` (`user_id`),
  UNIQUE KEY `uq_staff_code` (`employee_code`),
  INDEX `idx_staff_boutique` (`boutique_id`),
  CONSTRAINT `fk_staff_user` FOREIGN KEY (`user_id`)
    REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_staff_boutique` FOREIGN KEY (`boutique_id`)
    REFERENCES `boutiques` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 5. BRANDS TABLE
-- -------------------------------------------------------------
CREATE TABLE `brands` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `slug` VARCHAR(100) NOT NULL,
  `logo_url` VARCHAR(500) NOT NULL,
  `banner_url` VARCHAR(500) NULL,
  `country_of_origin` VARCHAR(100) NOT NULL DEFAULT 'Switzerland',
  `founded_year` INT NOT NULL,
  `description` TEXT NOT NULL,
  `website_url` VARCHAR(255) NULL,
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_brands_name` (`name`),
  UNIQUE KEY `uq_brands_slug` (`slug`),
  INDEX `idx_brands_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 6. WATCH CATEGORIES TABLE
-- -------------------------------------------------------------
CREATE TABLE `watch_categories` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `slug` VARCHAR(100) NOT NULL,
  `description` TEXT NOT NULL,
  `image_url` VARCHAR(500) NULL,
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_categories_name` (`name`),
  UNIQUE KEY `uq_categories_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 7. WATCHES TABLE
-- -------------------------------------------------------------
CREATE TABLE `watches` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `brand_id` INT NOT NULL,
  `category_id` INT NOT NULL,
  `model_name` VARCHAR(150) NOT NULL,
  `reference_number` VARCHAR(100) NOT NULL,
  `description` TEXT NOT NULL,
  `price` DECIMAL(12,2) NOT NULL,
  `movement` ENUM('Automatic', 'Manual-wind', 'Quartz', 'Tourbillon', 'Spring Drive') NOT NULL DEFAULT 'Automatic',
  `case_material` VARCHAR(100) NOT NULL DEFAULT 'Oystersteel',
  `case_diameter_mm` DECIMAL(4,1) NOT NULL,
  `case_thickness_mm` DECIMAL(4,1) NOT NULL DEFAULT 12.0,
  `dial_color` VARCHAR(50) NOT NULL,
  `strap_material` VARCHAR(100) NOT NULL,
  `water_resistance` VARCHAR(50) NOT NULL DEFAULT '100m / 330ft',
  `power_reserve_hours` INT NOT NULL DEFAULT 48,
  `crystal_material` VARCHAR(100) NOT NULL DEFAULT 'Sapphire Crystal (Scratch-resistant)',
  `complications` VARCHAR(255) NOT NULL DEFAULT 'Date',
  `warranty_years` INT NOT NULL DEFAULT 5,
  `release_year` INT NULL,
  `gender` ENUM('Men', 'Women', 'Unisex') NOT NULL DEFAULT 'Unisex',
  `primary_image_url` VARCHAR(500) NOT NULL,
  `is_featured` BOOLEAN NOT NULL DEFAULT FALSE,
  `is_limited_edition` BOOLEAN NOT NULL DEFAULT FALSE,
  `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_watches_ref` (`reference_number`),
  INDEX `idx_watches_brand` (`brand_id`),
  INDEX `idx_watches_category` (`category_id`),
  INDEX `idx_watches_price` (`price`),
  INDEX `idx_watches_status` (`status`),
  INDEX `idx_watches_movement` (`movement`),
  INDEX `idx_watches_featured` (`is_featured`),
  CONSTRAINT `chk_watches_price` CHECK (`price` >= 0),
  CONSTRAINT `fk_watches_brand` FOREIGN KEY (`brand_id`)
    REFERENCES `brands` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_watches_category` FOREIGN KEY (`category_id`)
    REFERENCES `watch_categories` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 8. WATCH IMAGES TABLE
-- -------------------------------------------------------------
CREATE TABLE `watch_images` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `watch_id` INT NOT NULL,
  `image_url` VARCHAR(500) NOT NULL,
  `caption` VARCHAR(150) NULL,
  `display_order` INT NOT NULL DEFAULT 0,
  `is_primary` BOOLEAN NOT NULL DEFAULT FALSE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_watch_images_watch` (`watch_id`),
  CONSTRAINT `fk_watch_images_watch` FOREIGN KEY (`watch_id`)
    REFERENCES `watches` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 9. INVENTORY TABLE (PHYSICAL SERIALIZED LUXURY WATCHES)
-- -------------------------------------------------------------
CREATE TABLE `inventory` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `watch_id` INT NOT NULL,
  `boutique_id` INT NOT NULL,
  `serial_number` VARCHAR(100) NOT NULL,
  `inventory_code` VARCHAR(50) NOT NULL,
  `status` ENUM('available', 'reserved', 'sold', 'maintenance') NOT NULL DEFAULT 'available',
  `condition_grade` ENUM('Brand New', 'Mint', 'Near Mint', 'Store Display') NOT NULL DEFAULT 'Brand New',
  `purchase_price` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `acquisition_date` DATE NOT NULL,
  `notes` TEXT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_inventory_serial` (`serial_number`),
  UNIQUE KEY `uq_inventory_code` (`inventory_code`),
  INDEX `idx_inventory_watch` (`watch_id`),
  INDEX `idx_inventory_boutique` (`boutique_id`),
  INDEX `idx_inventory_status` (`status`),
  CONSTRAINT `chk_inventory_purchase_price` CHECK (`purchase_price` >= 0),
  CONSTRAINT `fk_inventory_watch` FOREIGN KEY (`watch_id`)
    REFERENCES `watches` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_inventory_boutique` FOREIGN KEY (`boutique_id`)
    REFERENCES `boutiques` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 10. BOOKINGS TABLE
-- -------------------------------------------------------------
CREATE TABLE `bookings` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `booking_reference` VARCHAR(50) NOT NULL,
  `customer_id` INT NOT NULL,
  `watch_id` INT NOT NULL,
  `inventory_id` INT NULL,
  `boutique_id` INT NOT NULL,
  `assigned_staff_id` INT NULL,
  `booking_date` DATE NOT NULL,
  `preferred_time` TIME NOT NULL,
  `booking_type` ENUM('reservation', 'viewing', 'inquiry') NOT NULL DEFAULT 'reservation',
  `status` ENUM('pending', 'confirmed', 'rejected', 'cancelled', 'completed') NOT NULL DEFAULT 'pending',
  `special_instructions` TEXT NULL,
  `cancellation_reason` TEXT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_booking_reference` (`booking_reference`),
  INDEX `idx_bookings_customer` (`customer_id`),
  INDEX `idx_bookings_watch` (`watch_id`),
  INDEX `idx_bookings_inventory` (`inventory_id`),
  INDEX `idx_bookings_boutique` (`boutique_id`),
  INDEX `idx_bookings_staff` (`assigned_staff_id`),
  INDEX `idx_bookings_status` (`status`),
  INDEX `idx_bookings_date` (`booking_date`),
  CONSTRAINT `fk_bookings_customer` FOREIGN KEY (`customer_id`)
    REFERENCES `customer_profiles` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_bookings_watch` FOREIGN KEY (`watch_id`)
    REFERENCES `watches` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_bookings_inventory` FOREIGN KEY (`inventory_id`)
    REFERENCES `inventory` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_bookings_boutique` FOREIGN KEY (`boutique_id`)
    REFERENCES `boutiques` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_bookings_staff` FOREIGN KEY (`assigned_staff_id`)
    REFERENCES `staff` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 11. BOOKING STATUS HISTORY TABLE
-- -------------------------------------------------------------
CREATE TABLE `booking_status_history` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `booking_id` INT NOT NULL,
  `old_status` ENUM('pending', 'confirmed', 'rejected', 'cancelled', 'completed') NULL,
  `new_status` ENUM('pending', 'confirmed', 'rejected', 'cancelled', 'completed') NOT NULL,
  `changed_by_user_id` INT NULL,
  `comment` VARCHAR(255) NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_bsh_booking` (`booking_id`),
  CONSTRAINT `fk_bsh_booking` FOREIGN KEY (`booking_id`)
    REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_bsh_user` FOREIGN KEY (`changed_by_user_id`)
    REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 12. APPOINTMENTS TABLE
-- -------------------------------------------------------------
CREATE TABLE `appointments` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `appointment_reference` VARCHAR(50) NOT NULL,
  `customer_id` INT NOT NULL,
  `boutique_id` INT NOT NULL,
  `staff_id` INT NULL,
  `appointment_date` DATE NOT NULL,
  `appointment_time` TIME NOT NULL,
  `duration_minutes` INT NOT NULL DEFAULT 60,
  `status` ENUM('scheduled', 'confirmed', 'completed', 'cancelled', 'rescheduled') NOT NULL DEFAULT 'scheduled',
  `guest_count` INT NOT NULL DEFAULT 1,
  `notes` TEXT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_appointment_reference` (`appointment_reference`),
  INDEX `idx_appointments_customer` (`customer_id`),
  INDEX `idx_appointments_boutique` (`boutique_id`),
  INDEX `idx_appointments_staff` (`staff_id`),
  INDEX `idx_appointments_date` (`appointment_date`),
  INDEX `idx_appointments_status` (`status`),
  CONSTRAINT `fk_appointments_customer` FOREIGN KEY (`customer_id`)
    REFERENCES `customer_profiles` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_appointments_boutique` FOREIGN KEY (`boutique_id`)
    REFERENCES `boutiques` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_appointments_staff` FOREIGN KEY (`staff_id`)
    REFERENCES `staff` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 13. WISHLISTS TABLE
-- -------------------------------------------------------------
CREATE TABLE `wishlists` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `customer_id` INT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_wishlist_customer` (`customer_id`),
  CONSTRAINT `fk_wishlist_customer` FOREIGN KEY (`customer_id`)
    REFERENCES `customer_profiles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 14. WISHLIST ITEMS TABLE
-- -------------------------------------------------------------
CREATE TABLE `wishlist_items` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `wishlist_id` INT NOT NULL,
  `watch_id` INT NOT NULL,
  `added_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_wishlist_watch` (`wishlist_id`, `watch_id`),
  INDEX `idx_wi_wishlist` (`wishlist_id`),
  INDEX `idx_wi_watch` (`watch_id`),
  CONSTRAINT `fk_wi_wishlist` FOREIGN KEY (`wishlist_id`)
    REFERENCES `wishlists` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_wi_watch` FOREIGN KEY (`watch_id`)
    REFERENCES `watches` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 15. ORDERS TABLE
-- -------------------------------------------------------------
CREATE TABLE `orders` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `order_reference` VARCHAR(50) NOT NULL,
  `customer_id` INT NOT NULL,
  `boutique_id` INT NOT NULL,
  `total_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `tax_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `status` ENUM('pending', 'confirmed', 'processing', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
  `shipping_address` TEXT NOT NULL,
  `notes` TEXT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_order_reference` (`order_reference`),
  INDEX `idx_orders_customer` (`customer_id`),
  INDEX `idx_orders_boutique` (`boutique_id`),
  INDEX `idx_orders_status` (`status`),
  CONSTRAINT `chk_orders_total` CHECK (`total_amount` >= 0),
  CONSTRAINT `fk_orders_customer` FOREIGN KEY (`customer_id`)
    REFERENCES `customer_profiles` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_orders_boutique` FOREIGN KEY (`boutique_id`)
    REFERENCES `boutiques` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 16. ORDER ITEMS TABLE
-- -------------------------------------------------------------
CREATE TABLE `order_items` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `order_id` INT NOT NULL,
  `watch_id` INT NOT NULL,
  `inventory_id` INT NULL,
  `unit_price` DECIMAL(12,2) NOT NULL,
  `quantity` INT NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_order_items_order` (`order_id`),
  INDEX `idx_order_items_watch` (`watch_id`),
  INDEX `idx_order_items_inv` (`inventory_id`),
  CONSTRAINT `chk_oi_quantity` CHECK (`quantity` > 0),
  CONSTRAINT `fk_order_items_order` FOREIGN KEY (`order_id`)
    REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_order_items_watch` FOREIGN KEY (`watch_id`)
    REFERENCES `watches` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_order_items_inventory` FOREIGN KEY (`inventory_id`)
    REFERENCES `inventory` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 17. PAYMENTS TABLE
-- -------------------------------------------------------------
CREATE TABLE `payments` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `payment_reference` VARCHAR(50) NOT NULL,
  `customer_id` INT NOT NULL,
  `booking_id` INT NULL,
  `order_id` INT NULL,
  `amount` DECIMAL(12,2) NOT NULL,
  `payment_method` ENUM('cash', 'upi', 'card', 'bank_transfer') NOT NULL DEFAULT 'card',
  `payment_status` ENUM('pending', 'paid', 'failed', 'refunded') NOT NULL DEFAULT 'pending',
  `transaction_reference` VARCHAR(100) NOT NULL,
  `payment_date` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `notes` TEXT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_payment_reference` (`payment_reference`),
  UNIQUE KEY `uq_transaction_reference` (`transaction_reference`),
  INDEX `idx_payments_customer` (`customer_id`),
  INDEX `idx_payments_booking` (`booking_id`),
  INDEX `idx_payments_order` (`order_id`),
  INDEX `idx_payments_status` (`payment_status`),
  CONSTRAINT `chk_payments_amount` CHECK (`amount` >= 0),
  CONSTRAINT `fk_payments_customer` FOREIGN KEY (`customer_id`)
    REFERENCES `customer_profiles` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_payments_booking` FOREIGN KEY (`booking_id`)
    REFERENCES `bookings` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_payments_order` FOREIGN KEY (`order_id`)
    REFERENCES `orders` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 18. INVENTORY TRANSACTIONS TABLE
-- -------------------------------------------------------------
CREATE TABLE `inventory_transactions` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `inventory_id` INT NOT NULL,
  `watch_id` INT NOT NULL,
  `boutique_id` INT NOT NULL,
  `transaction_type` ENUM('acquisition', 'transfer', 'reserved', 'sold', 'maintenance_in', 'maintenance_out', 'returned', 'adjustment') NOT NULL,
  `reference_type` ENUM('booking', 'order', 'manual', 'audit') NOT NULL DEFAULT 'manual',
  `reference_id` INT NULL,
  `notes` TEXT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_it_inventory` (`inventory_id`),
  INDEX `idx_it_watch` (`watch_id`),
  INDEX `idx_it_boutique` (`boutique_id`),
  INDEX `idx_it_type` (`transaction_type`),
  CONSTRAINT `fk_it_inventory` FOREIGN KEY (`inventory_id`)
    REFERENCES `inventory` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_it_watch` FOREIGN KEY (`watch_id`)
    REFERENCES `watches` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_it_boutique` FOREIGN KEY (`boutique_id`)
    REFERENCES `boutiques` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 19. WATCH CERTIFICATES TABLE
-- -------------------------------------------------------------
CREATE TABLE `watch_certificates` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `watch_id` INT NOT NULL,
  `inventory_id` INT NOT NULL,
  `certificate_number` VARCHAR(100) NOT NULL,
  `certificate_type` ENUM('COSC_chronometer', 'manufacture_warranty', 'origin_authenticity', 'gemstone_certification') NOT NULL,
  `issue_date` DATE NOT NULL,
  `expiry_date` DATE NULL,
  `issued_by` VARCHAR(150) NOT NULL,
  `digital_certificate_url` VARCHAR(500) NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_certificate_number` (`certificate_number`),
  INDEX `idx_cert_watch` (`watch_id`),
  INDEX `idx_cert_inventory` (`inventory_id`),
  CONSTRAINT `fk_cert_watch` FOREIGN KEY (`watch_id`)
    REFERENCES `watches` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_cert_inventory` FOREIGN KEY (`inventory_id`)
    REFERENCES `inventory` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 20. WATCH SERVICE HISTORY TABLE
-- -------------------------------------------------------------
CREATE TABLE `watch_service_history` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `inventory_id` INT NOT NULL,
  `service_date` DATE NOT NULL,
  `service_type` ENUM('routine_maintenance', 'polishing', 'movement_overhaul', 'waterproof_testing', 'strap_replacement') NOT NULL,
  `performed_by` VARCHAR(150) NOT NULL,
  `cost` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `description` TEXT NOT NULL,
  `next_recommended_service_date` DATE NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_service_inventory` (`inventory_id`),
  CONSTRAINT `chk_service_cost` CHECK (`cost` >= 0),
  CONSTRAINT `fk_service_inventory` FOREIGN KEY (`inventory_id`)
    REFERENCES `inventory` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------
-- 21. NOTIFICATIONS TABLE
-- -------------------------------------------------------------
CREATE TABLE `notifications` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `title` VARCHAR(150) NOT NULL,
  `message` TEXT NOT NULL,
  `type` ENUM('booking', 'appointment', 'order', 'system') NOT NULL DEFAULT 'system',
  `is_read` BOOLEAN NOT NULL DEFAULT FALSE,
  `reference_id` INT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_notifications_user` (`user_id`),
  INDEX `idx_notifications_read` (`is_read`),
  CONSTRAINT `fk_notifications_user` FOREIGN KEY (`user_id`)
    REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
