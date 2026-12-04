# LUXORA — Database Design & Technical Specification

## 1. Database Overview & Objectives

- **Database Name**: `luxora_db`
- **RDBMS Engine**: MySQL 8.0+ / 8.4
- **Storage Engine**: `InnoDB` (ACID compliant with row-level locking)
- **Character Set**: `utf8mb4`
- **Collation**: `utf8mb4_unicode_ci`
- **Domain**: Exclusively Luxury Watch Cataloging, Vault Stock Inventory, Bespoke Client Reservations, Boutique Salon Appointments, and Sales Auditing.

---

## 2. Relational Normalization (Up to 3NF)

LUXORA adheres strictly to the rules of relational database normalization:

### First Normal Form (1NF)
- **Atomic Attributes**: All columns contain indivisible, atomic values. Watch specifications (case diameter, thickness, movement, price) are stored as distinct scalar columns rather than delimited strings or raw JSON blobs.
- **Unique Identification**: Every table contains an explicit integer Primary Key (`id INT AUTO_INCREMENT PRIMARY KEY`).
- **No Repeating Groups**: Watch gallery images are decoupled into a dedicated `watch_images` table with explicit display ordering rather than an array column.

### Second Normal Form (2NF)
- Meets all 1NF conditions.
- **No Partial Functional Dependencies**: In all junction and associative tables (such as `wishlist_items` and `order_items`), non-key attributes depend fully on the complete primary key. In `wishlist_items`, `added_at` depends on the unique combination of `(customer_id, watch_id)`.

### Third Normal Form (3NF)
- Meets all 2NF conditions.
- **No Transitive Functional Dependencies**: Non-key columns depend *solely* on the primary key, and not on another non-key column:
  - Brand metadata (country of origin, founded year, logo) is stored in `brands`, not duplicated across each watch row in `watches`.
  - Boutique address, phone, and opening hours reside strictly in `boutiques`, referenced by foreign key in `inventory`, `bookings`, `appointments`, and `staff`.
  - Customer contact and shipping information resides in `customer_profiles`, linked via `user_id`.

---

## 3. Physical Inventory Separation (Catalog vs. Vault Stock)

A pivotal horological DBMS design distinction in LUXORA is the segregation between:
1. **Catalog Model Definition (`watches`)**: Represents the horological design and reference specification (e.g., *Rolex Submariner Date Ref. 126610LN*, retail price \$10,250, 41mm Oystersteel case).
2. **Physical Serialized Unit (`inventory`)**: Represents a physical watch housed in a specific boutique vault with an individual laser-engraved serial number (e.g., `SN-884920`), acquisition cost, condition grade, and dynamic availability state:
   - `available`: In vault or display cabinet, ready for viewing or purchase.
   - `reserved`: Placed on hold by an active confirmed client reservation.
   - `sold`: Fulfilled to patron.
   - `maintenance`: In atelier for regulation, polishing, or COSC recertification.

---

## 4. ACID Concurrency & Row-Level Locking Protocol

In high-value luxury watch transactions, multiple patrons or staff members may attempt to reserve or purchase the same unique physical timepiece simultaneously.

### The Double-Booking Prevention Strategy:
When confirming a reservation or executing a handover, the backend initiates a transaction and executes:
```sql
SELECT id, status 
FROM inventory 
WHERE id = ? 
FOR UPDATE;
```
1. `FOR UPDATE` acquires an exclusive row-level write lock on the physical inventory record.
2. The engine checks if `status = 'available'`. If another transaction already transitioned it or holds a lock, subsequent requests wait or abort safely.
3. Upon confirmation, the status updates to `reserved` or `sold`.
4. Transaction calls `COMMIT` (or `ROLLBACK` on conflict), releasing the lock.

---

## 5. Automated Database Triggers

### 1. `trg_booking_status_history`
- **Timing**: `AFTER UPDATE ON bookings`
- **Purpose**: Whenever a booking's status changes (`pending` ➔ `confirmed` ➔ `completed`), it automatically inserts a record into `booking_status_history` with the timestamp and previous/new states.

### 2. `trg_inventory_reservation`
- **Timing**: `AFTER UPDATE ON bookings`
- **Purpose**: When a booking transitions to `confirmed` with an assigned `inventory_id`, this trigger updates the physical inventory item's status to `reserved`.

### 3. `trg_booking_cancellation_restore`
- **Timing**: `AFTER UPDATE ON bookings`
- **Purpose**: If a booking is `cancelled` or `rejected`, this trigger reverts the allocated inventory unit back to `available`.

### 4. `trg_inventory_movement_log`
- **Timing**: `AFTER UPDATE ON inventory`
- **Purpose**: Automatically logs state changes into `inventory_transactions` to preserve an immutable audit trail for boutique vault compliance.

---

## 6. Stored Procedures Specification

### `book_luxury_watch`
- **Parameters**: `IN p_customer_id`, `IN p_watch_id`, `IN p_boutique_id`, `IN p_date`, `IN p_time`, `IN p_type`, `IN p_notes`, `OUT p_booking_ref`, `OUT p_status`
- **Logic**: Verifies active watch status, confirms stock availability, generates `LUX-YYYY-XXXXX` reference, inserts booking, and assigns available inventory unit within a managed transaction.

### `cancel_watch_booking`
- **Parameters**: `IN p_booking_id`, `IN p_reason`, `OUT p_success`
- **Logic**: Verifies booking eligibility (cannot cancel already completed handovers), sets status to `cancelled`, and unlocks the inventory item.

### `get_customer_booking_history`
- **Parameters**: `IN p_customer_id`
- **Logic**: Returns formatted history joining `bookings`, `watches`, `brands`, and `boutiques`.

### `generate_monthly_revenue`
- **Parameters**: `IN p_year`, `IN p_month`
- **Logic**: Aggregates settled order revenue and payments for financial reporting.

### `get_inventory_summary`
- **Parameters**: `IN p_boutique_id`
- **Logic**: Aggregates counts of available, reserved, sold, and maintenance units per model.

---

## 7. Relational Views

1. **`available_watches_view`**: Aggregates watches with `available_units > 0`, brand metadata, category, and minimum boutique pricing.
2. **`booking_details_view`**: Joins bookings with customer profile, watch specs, assigned staff specialist, and boutique details.
3. **`customer_booking_history_view`**: Dedicated patron view isolating personal reservations and order statuses.
4. **`monthly_revenue_view`**: Monthly sales rollups calculating gross revenue and completed transaction volume.
5. **`inventory_summary_view`**: Vault-level stock counts aggregated by brand, watch model, and boutique.
6. **`popular_watches_view`**: Computes an engagement score based on booking counts, completed orders, and customer wishlist adds.

---

## 8. Indexing Strategy

- **B-Tree Indexes on Foreign Keys**: Indexes created on all `brand_id`, `category_id`, `boutique_id`, `customer_id`, `watch_id`, and `inventory_id` columns to ensure fast joins.
- **Unique Indexes**:
  - `watches.reference_number`
  - `inventory.serial_number`
  - `inventory.inventory_code`
  - `bookings.booking_reference`
  - `appointments.appointment_reference`
  - `orders.order_reference`
  - `payments.payment_reference`
  - `payments.transaction_reference`
  - `watch_certificates.certificate_number`
- **Composite Indexes**:
  - `inventory(watch_id, status)` for instant stock availability lookups.
  - `bookings(booking_date, status)` for daily salon schedule queries.
