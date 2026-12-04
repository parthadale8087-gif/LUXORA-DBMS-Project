-- =================================================================
-- LUXORA: Luxury Watch Booking & Management System
-- SQL Views (MySQL 8.0+)
-- =================================================================

USE `luxora_db`;

-- -------------------------------------------------------------
-- 1. available_watches_view
-- -------------------------------------------------------------
DROP VIEW IF EXISTS `available_watches_view`;
CREATE VIEW `available_watches_view` AS
SELECT 
    w.id AS watch_id,
    w.model_name,
    w.reference_number,
    w.description,
    w.price,
    w.movement,
    w.case_material,
    w.case_diameter_mm,
    w.case_thickness_mm,
    w.dial_color,
    w.strap_material,
    w.water_resistance,
    w.power_reserve_hours,
    w.crystal_material,
    w.complications,
    w.warranty_years,
    w.release_year,
    w.gender,
    w.primary_image_url,
    w.is_featured,
    w.is_limited_edition,
    w.status AS watch_status,
    b.id AS brand_id,
    b.name AS brand_name,
    b.logo_url AS brand_logo_url,
    b.country_of_origin AS brand_country,
    c.id AS category_id,
    c.name AS category_name,
    c.slug AS category_slug,
    COALESCE(COUNT(CASE WHEN inv.status = 'available' THEN 1 END), 0) AS available_units,
    COALESCE(COUNT(CASE WHEN inv.status = 'reserved' THEN 1 END), 0) AS reserved_units,
    COALESCE(COUNT(CASE WHEN inv.status = 'sold' THEN 1 END), 0) AS sold_units,
    COALESCE(COUNT(inv.id), 0) AS total_units
FROM `watches` w
INNER JOIN `brands` b ON w.brand_id = b.id
INNER JOIN `watch_categories` c ON w.category_id = c.id
LEFT JOIN `inventory` inv ON w.id = inv.watch_id
WHERE w.status = 'active'
GROUP BY 
    w.id, w.model_name, w.reference_number, w.description, w.price,
    w.movement, w.case_material, w.case_diameter_mm, w.case_thickness_mm,
    w.dial_color, w.strap_material, w.water_resistance, w.power_reserve_hours,
    w.crystal_material, w.complications, w.warranty_years, w.release_year,
    w.gender, w.primary_image_url, w.is_featured, w.is_limited_edition,
    w.status, b.id, b.name, b.logo_url, b.country_of_origin, c.id, c.name, c.slug;

-- -------------------------------------------------------------
-- 2. booking_details_view
-- -------------------------------------------------------------
DROP VIEW IF EXISTS `booking_details_view`;
CREATE VIEW `booking_details_view` AS
SELECT 
    bk.id AS booking_id,
    bk.booking_reference,
    bk.booking_type,
    bk.status AS booking_status,
    bk.booking_date,
    bk.preferred_time,
    bk.special_instructions,
    bk.cancellation_reason,
    bk.created_at AS booking_created_at,
    bk.updated_at AS booking_updated_at,
    -- Customer details
    cp.id AS customer_profile_id,
    cp.full_name AS customer_name,
    cp.phone AS customer_phone,
    cp.city AS customer_city,
    u.id AS customer_user_id,
    u.email AS customer_email,
    -- Watch details
    w.id AS watch_id,
    w.model_name,
    w.reference_number,
    w.price AS watch_price,
    w.primary_image_url AS watch_image,
    b.id AS brand_id,
    b.name AS brand_name,
    c.name AS category_name,
    -- Inventory details
    inv.id AS inventory_id,
    inv.serial_number AS inventory_serial_number,
    inv.inventory_code,
    inv.status AS inventory_status,
    -- Boutique details
    bt.id AS boutique_id,
    bt.name AS boutique_name,
    bt.city AS boutique_city,
    bt.address AS boutique_address,
    -- Staff details
    st.id AS staff_id,
    st.full_name AS staff_name,
    st.employee_code AS staff_code
FROM `bookings` bk
INNER JOIN `customer_profiles` cp ON bk.customer_id = cp.id
INNER JOIN `users` u ON cp.user_id = u.id
INNER JOIN `watches` w ON bk.watch_id = w.id
INNER JOIN `brands` b ON w.brand_id = b.id
INNER JOIN `watch_categories` c ON w.category_id = c.id
INNER JOIN `boutiques` bt ON bk.boutique_id = bt.id
LEFT JOIN `inventory` inv ON bk.inventory_id = inv.id
LEFT JOIN `staff` st ON bk.assigned_staff_id = st.id;

-- -------------------------------------------------------------
-- 3. customer_booking_history_view
-- -------------------------------------------------------------
DROP VIEW IF EXISTS `customer_booking_history_view`;
CREATE VIEW `customer_booking_history_view` AS
SELECT 
    bk.id AS booking_id,
    bk.booking_reference,
    bk.customer_id,
    u.id AS user_id,
    u.email,
    cp.full_name AS customer_name,
    cp.phone,
    w.id AS watch_id,
    w.model_name,
    w.reference_number,
    w.price,
    w.primary_image_url,
    b.name AS brand_name,
    bt.name AS boutique_name,
    bt.city AS boutique_city,
    bk.booking_date,
    bk.preferred_time,
    bk.booking_type,
    bk.status AS booking_status,
    bk.special_instructions,
    bk.cancellation_reason,
    bk.created_at
FROM `bookings` bk
INNER JOIN `customer_profiles` cp ON bk.customer_id = cp.id
INNER JOIN `users` u ON cp.user_id = u.id
INNER JOIN `watches` w ON bk.watch_id = w.id
INNER JOIN `brands` b ON w.brand_id = b.id
INNER JOIN `boutiques` bt ON bk.boutique_id = bt.id;

-- -------------------------------------------------------------
-- 4. monthly_revenue_view
-- -------------------------------------------------------------
DROP VIEW IF EXISTS `monthly_revenue_view`;
CREATE VIEW `monthly_revenue_view` AS
SELECT 
    YEAR(p.payment_date) AS `revenue_year`,
    MONTH(p.payment_date) AS `revenue_month`,
    DATE_FORMAT(p.payment_date, '%Y-%m') AS `month_period`,
    DATE_FORMAT(p.payment_date, '%M %Y') AS `month_name`,
    COUNT(p.id) AS `total_transactions`,
    SUM(CASE WHEN p.payment_status = 'paid' THEN p.amount ELSE 0 END) AS `total_revenue`,
    SUM(CASE WHEN p.payment_method = 'card' AND p.payment_status = 'paid' THEN p.amount ELSE 0 END) AS `card_revenue`,
    SUM(CASE WHEN p.payment_method = 'bank_transfer' AND p.payment_status = 'paid' THEN p.amount ELSE 0 END) AS `wire_revenue`,
    SUM(CASE WHEN p.payment_method = 'cash' AND p.payment_status = 'paid' THEN p.amount ELSE 0 END) AS `cash_revenue`,
    SUM(CASE WHEN p.payment_method = 'upi' AND p.payment_status = 'paid' THEN p.amount ELSE 0 END) AS `upi_revenue`,
    AVG(CASE WHEN p.payment_status = 'paid' THEN p.amount ELSE NULL END) AS `average_transaction_value`
FROM `payments` p
GROUP BY 
    YEAR(p.payment_date), 
    MONTH(p.payment_date), 
    DATE_FORMAT(p.payment_date, '%Y-%m'),
    DATE_FORMAT(p.payment_date, '%M %Y');

-- -------------------------------------------------------------
-- 5. inventory_summary_view
-- -------------------------------------------------------------
DROP VIEW IF EXISTS `inventory_summary_view`;
CREATE VIEW `inventory_summary_view` AS
SELECT 
    w.id AS watch_id,
    w.model_name,
    w.reference_number,
    b.name AS brand_name,
    c.name AS category_name,
    bt.id AS boutique_id,
    bt.name AS boutique_name,
    bt.city AS boutique_city,
    COUNT(inv.id) AS total_stock,
    SUM(CASE WHEN inv.status = 'available' THEN 1 ELSE 0 END) AS available_stock,
    SUM(CASE WHEN inv.status = 'reserved' THEN 1 ELSE 0 END) AS reserved_stock,
    SUM(CASE WHEN inv.status = 'sold' THEN 1 ELSE 0 END) AS sold_stock,
    SUM(CASE WHEN inv.status = 'maintenance' THEN 1 ELSE 0 END) AS maintenance_stock,
    SUM(CASE WHEN inv.status = 'available' THEN w.price ELSE 0 END) AS available_retail_value,
    SUM(CASE WHEN inv.status = 'sold' THEN inv.purchase_price ELSE 0 END) AS sold_cost_value
FROM `watches` w
INNER JOIN `brands` b ON w.brand_id = b.id
INNER JOIN `watch_categories` c ON w.category_id = c.id
CROSS JOIN `boutiques` bt
LEFT JOIN `inventory` inv ON w.id = inv.watch_id AND bt.id = inv.boutique_id
GROUP BY 
    w.id, w.model_name, w.reference_number, b.name, c.name,
    bt.id, bt.name, bt.city;

-- -------------------------------------------------------------
-- 6. popular_watches_view
-- -------------------------------------------------------------
DROP VIEW IF EXISTS `popular_watches_view`;
CREATE VIEW `popular_watches_view` AS
SELECT 
    w.id AS watch_id,
    w.model_name,
    w.reference_number,
    w.price,
    w.primary_image_url,
    b.name AS brand_name,
    c.name AS category_name,
    COUNT(DISTINCT bk.id) AS total_bookings,
    COUNT(DISTINCT oi.id) AS total_orders,
    COUNT(DISTINCT wi.id) AS total_wishlist_saves,
    (COUNT(DISTINCT bk.id) * 3 + COUNT(DISTINCT oi.id) * 5 + COUNT(DISTINCT wi.id)) AS popularity_score
FROM `watches` w
INNER JOIN `brands` b ON w.brand_id = b.id
INNER JOIN `watch_categories` c ON w.category_id = c.id
LEFT JOIN `bookings` bk ON w.id = bk.watch_id
LEFT JOIN `order_items` oi ON w.id = oi.watch_id
LEFT JOIN `wishlist_items` wi ON w.id = wi.watch_id
WHERE w.status = 'active'
GROUP BY 
    w.id, w.model_name, w.reference_number, w.price, w.primary_image_url,
    b.name, c.name;
