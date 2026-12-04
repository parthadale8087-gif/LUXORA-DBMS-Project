-- =================================================================
-- LUXORA: Luxury Watch Booking & Management System
-- Demonstrative SQL Queries for Academic DBMS Evaluation (25+ Queries)
-- =================================================================

USE `luxora_db`;

-- -------------------------------------------------------------
-- QUERY 1: Basic Projection with Filter and Sorting
-- Retrieve all active automatic watches priced over $20,000, sorted descending by price.
-- -------------------------------------------------------------
SELECT 
    model_name, 
    reference_number, 
    price, 
    movement, 
    case_material, 
    power_reserve_hours
FROM watches
WHERE status = 'active' 
  AND movement = 'Automatic' 
  AND price > 20000.00
ORDER BY price DESC;

-- -------------------------------------------------------------
-- QUERY 2: Multi-table INNER JOIN
-- List all watches with their respective Brand Name and Category Name.
-- -------------------------------------------------------------
SELECT 
    w.id AS watch_id,
    b.name AS brand_name,
    w.model_name,
    w.reference_number,
    c.name AS category_name,
    w.price,
    w.case_diameter_mm,
    w.water_resistance
FROM watches w
INNER JOIN brands b ON w.brand_id = b.id
INNER JOIN watch_categories c ON w.category_id = c.id
ORDER BY b.name ASC, w.price DESC;

-- -------------------------------------------------------------
-- QUERY 3: LEFT JOIN with Aggregation & GROUP BY
-- Count total physical inventory units and calculate available stock for each brand.
-- -------------------------------------------------------------
SELECT 
    b.name AS brand_name,
    b.country_of_origin,
    COUNT(DISTINCT w.id) AS total_catalog_models,
    COUNT(inv.id) AS total_inventory_units,
    SUM(CASE WHEN inv.status = 'available' THEN 1 ELSE 0 END) AS available_units,
    COALESCE(SUM(CASE WHEN inv.status = 'available' THEN w.price ELSE 0 END), 0) AS total_available_retail_value
FROM brands b
LEFT JOIN watches w ON b.id = w.brand_id
LEFT JOIN inventory inv ON w.id = inv.watch_id
GROUP BY b.id, b.name, b.country_of_origin
ORDER BY total_available_retail_value DESC;

-- -------------------------------------------------------------
-- QUERY 4: GROUP BY with HAVING Clause
-- Find categories that have an average watch retail price exceeding $30,000.
-- -------------------------------------------------------------
SELECT 
    c.name AS category_name,
    COUNT(w.id) AS model_count,
    ROUND(AVG(w.price), 2) AS average_price,
    MIN(w.price) AS min_price,
    MAX(w.price) AS max_price
FROM watch_categories c
INNER JOIN watches w ON c.id = w.category_id
GROUP BY c.id, c.name
HAVING AVG(w.price) > 30000.00
ORDER BY average_price DESC;

-- -------------------------------------------------------------
-- QUERY 5: Correlated Subquery
-- Retrieve watches that are priced higher than the average price of their brand.
-- -------------------------------------------------------------
SELECT 
    w.model_name, 
    w.reference_number, 
    b.name AS brand_name, 
    w.price,
    (SELECT ROUND(AVG(w2.price), 2) FROM watches w2 WHERE w2.brand_id = w.brand_id) AS brand_average_price
FROM watches w
INNER JOIN brands b ON w.brand_id = b.id
WHERE w.price > (
    SELECT AVG(w2.price) 
    FROM watches w2 
    WHERE w2.brand_id = w.brand_id
)
ORDER BY (w.price - (SELECT AVG(w3.price) FROM watches w3 WHERE w3.brand_id = w.brand_id)) DESC;

-- -------------------------------------------------------------
-- QUERY 6: Subquery with IN Operator
-- Find all customers who have booked watches manufactured by Patek Philippe or Richard Mille.
-- -------------------------------------------------------------
SELECT DISTINCT 
    cp.id AS customer_id,
    cp.full_name,
    cp.city,
    u.email
FROM customer_profiles cp
INNER JOIN users u ON cp.user_id = u.id
INNER JOIN bookings bk ON cp.id = bk.customer_id
WHERE bk.watch_id IN (
    SELECT w.id 
    FROM watches w 
    INNER JOIN brands b ON w.brand_id = b.id 
    WHERE b.name IN ('Patek Philippe', 'Richard Mille')
);

-- -------------------------------------------------------------
-- QUERY 7: Subquery with EXISTS Operator
-- Find all boutiques that currently hold at least one 'reserved' physical watch.
-- -------------------------------------------------------------
SELECT 
    bt.name AS boutique_name,
    bt.city,
    bt.phone
FROM boutiques bt
WHERE EXISTS (
    SELECT 1 
    FROM inventory inv 
    WHERE inv.boutique_id = bt.id 
      AND inv.status = 'reserved'
);

-- -------------------------------------------------------------
-- QUERY 8: Multi-table JOIN for Booking Dossier
-- Complete booking view joining customer, profile, watch, brand, boutique, and staff.
-- -------------------------------------------------------------
SELECT 
    bk.booking_reference,
    bk.booking_date,
    bk.preferred_time,
    bk.status AS booking_status,
    cp.full_name AS customer_name,
    cp.phone AS customer_phone,
    b.name AS brand,
    w.model_name,
    w.reference_number,
    w.price,
    bt.name AS boutique_name,
    COALESCE(st.full_name, 'Unassigned') AS assigned_specialist
FROM bookings bk
INNER JOIN customer_profiles cp ON bk.customer_id = cp.id
INNER JOIN watches w ON bk.watch_id = w.id
INNER JOIN brands b ON w.brand_id = b.id
INNER JOIN boutiques bt ON bk.boutique_id = bt.id
LEFT JOIN staff st ON bk.assigned_staff_id = st.id
ORDER BY bk.booking_date DESC;

-- -------------------------------------------------------------
-- QUERY 9: RIGHT OUTER JOIN
-- Verify boutique coverage by joining staff with boutiques, including any boutique without staff.
-- -------------------------------------------------------------
SELECT 
    bt.code AS boutique_code,
    bt.name AS boutique_name,
    bt.city,
    st.employee_code,
    st.full_name AS staff_member,
    st.designation
FROM staff st
RIGHT OUTER JOIN boutiques bt ON st.boutique_id = bt.id
ORDER BY bt.id ASC;

-- -------------------------------------------------------------
-- QUERY 10: Date Functions & Temporal Windowing
-- Identify all bookings scheduled within the next 14 days.
-- -------------------------------------------------------------
SELECT 
    booking_reference,
    booking_date,
    preferred_time,
    DATEDIFF(booking_date, CURDATE()) AS days_until_visit,
    DAYNAME(booking_date) AS day_of_week,
    status
FROM bookings
WHERE booking_date >= CURDATE()
  AND booking_date <= DATE_ADD(CURDATE(), INTERVAL 14 DAY)
ORDER BY booking_date ASC;

-- -------------------------------------------------------------
-- QUERY 11: Window Function (RANK / ROW_NUMBER)
-- Rank watches within each category based on retail price.
-- -------------------------------------------------------------
SELECT 
    c.name AS category_name,
    w.model_name,
    b.name AS brand_name,
    w.price,
    ROW_NUMBER() OVER (PARTITION BY c.id ORDER BY w.price DESC) AS price_rank_in_category
FROM watches w
INNER JOIN watch_categories c ON w.category_id = c.id
INNER JOIN brands b ON w.brand_id = b.id
ORDER BY c.name, price_rank_in_category;

-- -------------------------------------------------------------
-- QUERY 12: Aggregate Revenue by Payment Method
-- Calculate settled gross amount, transaction count, and percentage share by payment method.
-- -------------------------------------------------------------
SELECT 
    payment_method,
    COUNT(id) AS transaction_count,
    SUM(amount) AS total_settled,
    ROUND(AVG(amount), 2) AS average_ticket_size,
    ROUND((SUM(amount) / (SELECT SUM(amount) FROM payments WHERE payment_status = 'paid')) * 100, 2) AS percentage_share
FROM payments
WHERE payment_status = 'paid'
GROUP BY payment_method
ORDER BY total_settled DESC;

-- -------------------------------------------------------------
-- QUERY 13: Customer Lifetime Value (CLV) Calculation
-- Aggregate total spend per customer from completed orders and paid transactions.
-- -------------------------------------------------------------
SELECT 
    cp.id AS customer_id,
    cp.full_name,
    u.email,
    cp.city,
    COUNT(DISTINCT o.id) AS total_orders_placed,
    COALESCE(SUM(o.total_amount), 0) AS total_order_spend,
    COUNT(DISTINCT bk.id) AS total_bookings_made
FROM customer_profiles cp
INNER JOIN users u ON cp.user_id = u.id
LEFT JOIN orders o ON cp.id = o.customer_id AND o.status = 'completed'
LEFT JOIN bookings bk ON cp.id = bk.customer_id
GROUP BY cp.id, cp.full_name, u.email, cp.city
ORDER BY total_order_spend DESC;

-- -------------------------------------------------------------
-- QUERY 14: Top 5 Most Wishlisted Luxury Watches
-- Identify customer demand trends by counting wishlist saves.
-- -------------------------------------------------------------
SELECT 
    w.id AS watch_id,
    b.name AS brand_name,
    w.model_name,
    w.reference_number,
    w.price,
    COUNT(wi.id) AS wishlist_count
FROM watches w
INNER JOIN brands b ON w.brand_id = b.id
LEFT JOIN wishlist_items wi ON w.id = wi.watch_id
GROUP BY w.id, b.name, w.model_name, w.reference_number, w.price
ORDER BY wishlist_count DESC, w.price DESC
LIMIT 5;

-- -------------------------------------------------------------
-- QUERY 15: Physical Inventory Aging & Turnover Analysis
-- Calculate how many days physical watch units have remained in inventory.
-- -------------------------------------------------------------
SELECT 
    inv.inventory_code,
    inv.serial_number,
    b.name AS brand_name,
    w.model_name,
    bt.city AS boutique_city,
    inv.status,
    inv.acquisition_date,
    DATEDIFF(CURDATE(), inv.acquisition_date) AS days_in_stock
FROM inventory inv
INNER JOIN watches w ON inv.watch_id = w.id
INNER JOIN brands b ON w.brand_id = b.id
INNER JOIN boutiques bt ON inv.boutique_id = bt.id
ORDER BY days_in_stock DESC;

-- -------------------------------------------------------------
-- QUERY 16: Verification of Watch Certificates & Authenticity
-- Join physical inventory with official COSC and Manufacture certificates.
-- -------------------------------------------------------------
SELECT 
    w.model_name,
    w.reference_number,
    inv.serial_number,
    cert.certificate_number,
    cert.certificate_type,
    cert.issued_by,
    cert.issue_date,
    cert.expiry_date
FROM watch_certificates cert
INNER JOIN inventory inv ON cert.inventory_id = inv.id
INNER JOIN watches w ON cert.watch_id = w.id
ORDER BY cert.issue_date DESC;

-- -------------------------------------------------------------
-- QUERY 17: Service History Tracking per Physical Asset
-- Detailed maintenance log per serial number with historical service expenditure.
-- -------------------------------------------------------------
SELECT 
    inv.serial_number,
    w.model_name,
    sh.service_type,
    sh.service_date,
    sh.performed_by,
    sh.cost,
    sh.description,
    sh.next_recommended_service_date
FROM watch_service_history sh
INNER JOIN inventory inv ON sh.inventory_id = inv.id
INNER JOIN watches w ON inv.watch_id = w.id
ORDER BY sh.service_date DESC;

-- -------------------------------------------------------------
-- QUERY 18: Staff Workload Distribution
-- Measure assigned bookings and appointments per horological specialist.
-- -------------------------------------------------------------
SELECT 
    st.employee_code,
    st.full_name AS staff_name,
    bt.name AS boutique_name,
    COUNT(DISTINCT bk.id) AS assigned_bookings,
    COUNT(DISTINCT apt.id) AS assigned_appointments
FROM staff st
INNER JOIN boutiques bt ON st.boutique_id = bt.id
LEFT JOIN bookings bk ON st.id = bk.assigned_staff_id
LEFT JOIN appointments apt ON st.id = apt.staff_id
GROUP BY st.id, st.employee_code, st.full_name, bt.name
ORDER BY (COUNT(DISTINCT bk.id) + COUNT(DISTINCT apt.id)) DESC;

-- -------------------------------------------------------------
-- QUERY 19: Unsold Inventory Potential Revenue Loss
-- Calculate capital tied up in inventory currently under maintenance.
-- -------------------------------------------------------------
SELECT 
    COUNT(inv.id) AS units_under_maintenance,
    SUM(inv.purchase_price) AS capital_cost_tied_up,
    SUM(w.price) AS total_retail_opportunity_value
FROM inventory inv
INNER JOIN watches w ON inv.watch_id = w.id
WHERE inv.status = 'maintenance';

-- -------------------------------------------------------------
-- QUERY 20: Dial Color & Case Material Preference Distribution
-- Aggregate catalog configuration matrix.
-- -------------------------------------------------------------
SELECT 
    case_material,
    dial_color,
    COUNT(*) AS watch_models_offered,
    ROUND(AVG(price), 2) AS average_price
FROM watches
WHERE status = 'active'
GROUP BY case_material, dial_color
ORDER BY watch_models_offered DESC, average_price DESC;

-- -------------------------------------------------------------
-- QUERY 21: Querying SQL View: available_watches_view
-- Rapid lookup of models with available physical units.
-- -------------------------------------------------------------
SELECT 
    watch_id,
    brand_name,
    model_name,
    reference_number,
    price,
    available_units,
    category_name
FROM available_watches_view
WHERE available_units > 0
ORDER BY price DESC;

-- -------------------------------------------------------------
-- QUERY 22: Querying SQL View: popular_watches_view
-- Retrieve watches with high combined popularity score.
-- -------------------------------------------------------------
SELECT 
    brand_name,
    model_name,
    price,
    total_bookings,
    total_orders,
    total_wishlist_saves,
    popularity_score
FROM popular_watches_view
ORDER BY popularity_score DESC
LIMIT 5;

-- -------------------------------------------------------------
-- QUERY 23: Querying SQL View: monthly_revenue_view
-- Historical monthly performance review.
-- -------------------------------------------------------------
SELECT 
    month_name,
    total_transactions,
    total_revenue,
    card_revenue,
    wire_revenue,
    average_transaction_value
FROM monthly_revenue_view
ORDER BY revenue_year DESC, revenue_month DESC;

-- -------------------------------------------------------------
-- QUERY 24: Calling Stored Procedure: get_customer_booking_history
-- Retrieve structured booking timeline for customer ID 1.
-- -------------------------------------------------------------
CALL get_customer_booking_history(1);

-- -------------------------------------------------------------
-- QUERY 25: Calling Stored Procedure: get_inventory_summary
-- Summarize current physical stock for Boutique 1 (Beverly Hills).
-- -------------------------------------------------------------
CALL get_inventory_summary(1);

-- -------------------------------------------------------------
-- QUERY 26: Audit Trail for Booking Status Transitions
-- Query chronological audit log of booking changes.
-- -------------------------------------------------------------
SELECT 
    bsh.id AS log_id,
    bk.booking_reference,
    bsh.old_status,
    bsh.new_status,
    COALESCE(u.email, 'System Engine') AS changed_by,
    bsh.comment,
    bsh.created_at
FROM booking_status_history bsh
INNER JOIN bookings bk ON bsh.booking_id = bk.id
LEFT JOIN users u ON bsh.changed_by_user_id = u.id
ORDER BY bsh.created_at DESC;

-- -------------------------------------------------------------
-- QUERY 27: Physical Inventory Movements Audit Trail
-- Chronological ledger from inventory_transactions.
-- -------------------------------------------------------------
SELECT 
    it.id AS transaction_id,
    inv.serial_number,
    w.model_name,
    bt.city AS boutique,
    it.transaction_type,
    it.reference_type,
    it.notes,
    it.created_at
FROM inventory_transactions it
INNER JOIN inventory inv ON it.inventory_id = inv.id
INNER JOIN watches w ON it.watch_id = w.id
INNER JOIN boutiques bt ON it.boutique_id = bt.id
ORDER BY it.created_at DESC;
