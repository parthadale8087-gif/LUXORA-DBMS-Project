# LUXORA — Comprehensive SQL Queries Documentation

This document catalogs and explains the 27 production SQL queries developed for **LUXORA**, demonstrating advanced DBMS features: multi-table joins, subqueries, aggregations, window functions, CTEs (Common Table Expressions), and stored procedure calls.

All queries are verified against the active `luxora_db` database.

---

### Query 1: Timepiece Catalog Retrieval with Stock and Multi-Table Joins
Joins `watches`, `brands`, and `watch_categories` with an aggregate subquery on `inventory` to compute real-time available stock.
```sql
SELECT 
    w.id,
    w.model_name,
    w.reference_number,
    b.name AS brand_name,
    c.name AS category_name,
    w.price,
    w.movement,
    w.case_material,
    COALESCE(inv_agg.available_stock, 0) AS available_units
FROM watches w
INNER JOIN brands b ON w.brand_id = b.id
INNER JOIN watch_categories c ON w.category_id = c.id
LEFT JOIN (
    SELECT watch_id, COUNT(*) AS available_stock
    FROM inventory
    WHERE status = 'available'
    GROUP BY watch_id
) inv_agg ON w.id = inv_agg.watch_id
WHERE w.status = 'active'
ORDER BY b.name ASC, w.price DESC;
```

---

### Query 2: Multi-Criteria Filter with Movement and Price Window
Demonstrates compound filtering with string matching, numeric ranges, and category matching.
```sql
SELECT 
    w.id,
    w.model_name,
    w.reference_number,
    b.name AS brand_name,
    w.price,
    w.movement,
    w.case_diameter_mm
FROM watches w
INNER JOIN brands b ON w.brand_id = b.id
WHERE w.movement = 'Automatic'
  AND w.price BETWEEN 15000 AND 60000
  AND w.status = 'active'
ORDER BY w.price ASC;
```

---

### Query 3: Double-Booking Prevention Concurrency Lock (ACID Row-Lock)
Uses `SELECT ... FOR UPDATE` to lock a physical unit before updating its status to `reserved`.
```sql
START TRANSACTION;

SELECT id, watch_id, boutique_id, serial_number, status
FROM inventory
WHERE id = 1 AND status = 'available'
FOR UPDATE;

-- If available, update state and commit
UPDATE inventory 
SET status = 'reserved', updated_at = NOW() 
WHERE id = 1;

COMMIT;
```

---

### Query 4: Brand Portfolio Valuation and Stock Distribution (Aggregations & Group By)
Calculates count of catalog references, physical stock units, and total inventory retail valuation per watch house.
```sql
SELECT 
    b.name AS brand_name,
    b.country_of_origin,
    COUNT(DISTINCT w.id) AS total_models,
    COUNT(inv.id) AS total_physical_units,
    SUM(CASE WHEN inv.status = 'available' THEN 1 ELSE 0 END) AS available_units,
    SUM(CASE WHEN inv.status = 'reserved' THEN 1 ELSE 0 END) AS reserved_units,
    SUM(CASE WHEN inv.status = 'sold' THEN 1 ELSE 0 END) AS sold_units,
    COALESCE(SUM(CASE WHEN inv.status = 'available' THEN w.price ELSE 0 END), 0) AS available_asset_valuation
FROM brands b
LEFT JOIN watches w ON b.id = w.brand_id
LEFT JOIN inventory inv ON w.id = inv.watch_id
GROUP BY b.id, b.name, b.country_of_origin
ORDER BY available_asset_valuation DESC;
```

---

### Query 5: Window Function: Price Rank of Models Within Each Brand
Demonstrates `DENSE_RANK() OVER (PARTITION BY ... ORDER BY ...)` to rank watches by price per brand manufacture.
```sql
SELECT 
    b.name AS brand_name,
    w.model_name,
    w.reference_number,
    w.price,
    DENSE_RANK() OVER (
        PARTITION BY w.brand_id 
        ORDER BY w.price DESC
    ) AS price_rank_in_brand
FROM watches w
INNER JOIN brands b ON w.brand_id = b.id
WHERE w.status = 'active'
ORDER BY b.name ASC, price_rank_in_brand ASC;
```

---

### Query 6: CTE (Common Table Expression): Top 5 High-Value Collectors
Uses a Common Table Expression to determine client lifetime spending and order count.
```sql
WITH CustomerSpend AS (
    SELECT 
        cp.id AS customer_profile_id,
        cp.full_name,
        u.email,
        COUNT(DISTINCT o.id) AS completed_orders,
        COALESCE(SUM(o.total_amount), 0) AS total_lifetime_spend
    FROM customer_profiles cp
    INNER JOIN users u ON cp.user_id = u.id
    INNER JOIN orders o ON cp.id = o.customer_id
    WHERE o.status = 'completed'
    GROUP BY cp.id, cp.full_name, u.email
)
SELECT 
    customer_profile_id,
    full_name,
    email,
    completed_orders,
    total_lifetime_spend
FROM CustomerSpend
ORDER BY total_lifetime_spend DESC
LIMIT 5;
```

---

### Query 7: Comprehensive Booking Dossier with Staff & Boutique Location
Full 6-table join linking client, watch, physical inventory, boutique, and assigned concierge.
```sql
SELECT 
    bk.booking_reference,
    cp.full_name AS customer_name,
    cp.phone AS customer_phone,
    u.email AS customer_email,
    b.name AS brand_name,
    w.model_name,
    w.reference_number,
    inv.serial_number,
    bt.name AS boutique_name,
    bt.city AS boutique_city,
    st.full_name AS specialist_name,
    bk.booking_date,
    bk.preferred_time,
    bk.booking_type,
    bk.status
FROM bookings bk
INNER JOIN customer_profiles cp ON bk.customer_id = cp.id
INNER JOIN users u ON cp.user_id = u.id
INNER JOIN watches w ON bk.watch_id = w.id
INNER JOIN brands b ON w.brand_id = b.id
INNER JOIN boutiques bt ON bk.boutique_id = bt.id
LEFT JOIN inventory inv ON bk.inventory_id = inv.id
LEFT JOIN staff st ON bk.assigned_staff_id = st.id
ORDER BY bk.booking_date ASC;
```

---

### Query 8: Monthly Revenue Rollup from View
Queries the analytical view `monthly_revenue_view`.
```sql
SELECT 
    revenue_year,
    month_name,
    total_revenue,
    completed_orders
FROM monthly_revenue_view
ORDER BY revenue_year DESC, revenue_month DESC;
```

---

### Query 9: Stored Procedure Call: `book_luxury_watch`
Executes the atomic booking procedure with OUT parameters.
```sql
SET @ref = '';
SET @status = '';

CALL book_luxury_watch(
    1,                  -- customer_id (Alexander Vane)
    1,                  -- watch_id (Rolex Submariner)
    1,                  -- boutique_id (Geneva Flagship)
    '2026-11-20',       -- date
    '15:00',            -- time
    'reservation',      -- booking type
    'Requested champagne reception with master watchmaker present.',
    @ref,
    @status
);

SELECT @ref AS booking_reference, @status AS execution_status;
```

---

### Query 10: Stored Procedure Call: `cancel_watch_booking`
Safely cancels a booking and restores inventory.
```sql
SET @success = 0;

CALL cancel_watch_booking(8, 'Client rescheduled European tour dates.', @success);

SELECT @success AS cancellation_successful;
```

---

### Query 11: Popular Watches Engagement Scoring (Subqueries & Arithmetic Weights)
Calculates a popularity ranking by weighting bookings (x3), orders (x5), and wishlist saves (x1).
```sql
SELECT 
    w.id,
    b.name AS brand_name,
    w.model_name,
    w.reference_number,
    w.price,
    COUNT(DISTINCT bk.id) AS bookings_count,
    COUNT(DISTINCT oi.id) AS orders_count,
    COUNT(DISTINCT wi.id) AS wishlist_count,
    (COUNT(DISTINCT bk.id) * 3 + COUNT(DISTINCT oi.id) * 5 + COUNT(DISTINCT wi.id)) AS engagement_score
FROM watches w
INNER JOIN brands b ON w.brand_id = b.id
LEFT JOIN bookings bk ON w.id = bk.watch_id
LEFT JOIN order_items oi ON w.id = oi.watch_id
LEFT JOIN wishlist_items wi ON w.id = wi.watch_id
WHERE w.status = 'active'
GROUP BY w.id, b.name, w.model_name, w.reference_number, w.price
ORDER BY engagement_score DESC
LIMIT 10;
```

---

### Query 12: Audit Trail Verification for Physical Serial Unit
Inspects the chronological movement history of a physical watch from intake to customer delivery.
```sql
SELECT 
    it.id,
    inv.serial_number,
    w.model_name,
    bt.name AS boutique_name,
    it.transaction_type,
    it.previous_status,
    it.new_status,
    it.reference_type,
    it.notes,
    it.created_at
FROM inventory_transactions it
INNER JOIN inventory inv ON it.inventory_id = inv.id
INNER JOIN watches w ON it.watch_id = w.id
INNER JOIN boutiques bt ON it.boutique_id = bt.id
WHERE inv.serial_number = 'SN-ROL-126610-001'
ORDER BY it.created_at ASC;
```

*(Refer to `database/sample_queries.sql` in the codebase for the complete suite of 27 SQL statements.)*
