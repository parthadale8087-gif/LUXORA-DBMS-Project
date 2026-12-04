# LUXORA — Entity Relationship (ER) Diagram

The following Mermaid diagram models the complete 21-table normalized database schema of the **LUXORA Luxury Watch Booking & Management System** (`luxora_db`).

```mermaid
erDiagram
    USERS ||--o| CUSTOMER_PROFILES : "has"
    USERS ||--o| STAFF : "has"
    BOUTIQUES ||--o{ STAFF : "employs"
    BOUTIQUES ||--o{ INVENTORY : "stores"
    BOUTIQUES ||--o{ BOOKINGS : "hosts"
    BOUTIQUES ||--o{ APPOINTMENTS : "hosts"
    BOUTIQUES ||--o{ ORDERS : "fulfills"

    BRANDS ||--o{ WATCHES : "manufactures"
    WATCH_CATEGORIES ||--o{ WATCHES : "categorizes"
    WATCHES ||--o{ WATCH_IMAGES : "displays"
    WATCHES ||--o{ INVENTORY : "stocks"
    WATCHES ||--o{ BOOKINGS : "reserved_in"
    WATCHES ||--o{ ORDER_ITEMS : "ordered_in"
    WATCHES ||--o{ WISHLIST_ITEMS : "saved_in"
    WATCHES ||--o{ WATCH_CERTIFICATES : "accredits"

    INVENTORY ||--o{ BOOKINGS : "allocated_to"
    INVENTORY ||--o{ ORDER_ITEMS : "fulfilled_as"
    INVENTORY ||--o{ INVENTORY_TRANSACTIONS : "logs"
    INVENTORY ||--o{ WATCH_CERTIFICATES : "authenticates"
    INVENTORY ||--o{ WATCH_SERVICE_HISTORY : "services"

    CUSTOMER_PROFILES ||--o{ BOOKINGS : "places"
    CUSTOMER_PROFILES ||--o{ APPOINTMENTS : "schedules"
    CUSTOMER_PROFILES ||--o{ ORDERS : "purchases"
    CUSTOMER_PROFILES ||--o{ WISHLIST_ITEMS : "adds"
    CUSTOMER_PROFILES ||--o{ PAYMENTS : "remits"

    STAFF ||--o{ BOOKINGS : "manages"
    STAFF ||--o{ APPOINTMENTS : "conducts"

    BOOKINGS ||--o{ BOOKING_STATUS_HISTORY : "tracks"
    BOOKINGS ||--o{ PAYMENTS : "deposits"

    ORDERS ||--o{ ORDER_ITEMS : "contains"
    ORDERS ||--o{ PAYMENTS : "settles"

    USERS {
        int id PK
        string email UK
        string password_hash
        enum role
        boolean is_active
        datetime created_at
        datetime updated_at
    }

    CUSTOMER_PROFILES {
        int id PK
        int user_id FK
        string full_name
        string phone
        string address
        string city
        string state
        string pin_code
        int preferred_boutique_id FK
    }

    STAFF {
        int id PK
        int user_id FK
        int boutique_id FK
        string full_name
        string employee_code UK
        string phone
        string designation
        boolean is_active
    }

    BOUTIQUES {
        int id PK
        string name
        string code UK
        string address
        string city
        string country
        string phone
        string opening_hours
        boolean is_active
    }

    BRANDS {
        int id PK
        string name UK
        string slug UK
        string logo_url
        string country_of_origin
        int founded_year
        text description
        boolean is_active
    }

    WATCH_CATEGORIES {
        int id PK
        string name UK
        string slug UK
        text description
        string image_url
        boolean is_active
    }

    WATCHES {
        int id PK
        int brand_id FK
        int category_id FK
        string model_name
        string reference_number UK
        text description
        decimal price
        enum movement
        string case_material
        decimal case_diameter_mm
        decimal case_thickness_mm
        string dial_color
        string strap_material
        string water_resistance
        int power_reserve_hours
        string crystal_material
        string complications
        int warranty_years
        int release_year
        enum gender
        string primary_image_url
        boolean is_featured
        boolean is_limited_edition
        enum status
    }

    WATCH_IMAGES {
        int id PK
        int watch_id FK
        string image_url
        string caption
        int display_order
        boolean is_primary
    }

    INVENTORY {
        int id PK
        int watch_id FK
        int boutique_id FK
        string serial_number UK
        string inventory_code UK
        enum status
        enum condition_grade
        decimal purchase_price
        date acquisition_date
        text notes
    }

    INVENTORY_TRANSACTIONS {
        int id PK
        int inventory_id FK
        int watch_id FK
        int boutique_id FK
        enum transaction_type
        enum reference_type
        int reference_id
        text notes
        datetime created_at
    }

    BOOKINGS {
        int id PK
        string booking_reference UK
        int customer_id FK
        int watch_id FK
        int inventory_id FK
        int boutique_id FK
        int assigned_staff_id FK
        date booking_date
        string preferred_time
        enum booking_type
        enum status
        text special_instructions
        text cancellation_reason
    }

    BOOKING_STATUS_HISTORY {
        int id PK
        int booking_id FK
        enum previous_status
        enum new_status
        text comment
        datetime changed_at
    }

    APPOINTMENTS {
        int id PK
        string appointment_reference UK
        int customer_id FK
        int boutique_id FK
        int staff_id FK
        date appointment_date
        string appointment_time
        int duration_minutes
        enum status
        int guest_count
        string purpose
        text notes
    }

    ORDERS {
        int id PK
        string order_reference UK
        int customer_id FK
        int boutique_id FK
        decimal total_amount
        decimal tax_amount
        enum status
        text shipping_address
        text notes
    }

    ORDER_ITEMS {
        int id PK
        int order_id FK
        int watch_id FK
        int inventory_id FK
        decimal unit_price
        int quantity
    }

    PAYMENTS {
        int id PK
        string payment_reference UK
        int customer_id FK
        int booking_id FK
        int order_id FK
        decimal amount
        enum payment_method
        enum payment_status
        string transaction_reference UK
        datetime payment_date
    }

    WISHLIST_ITEMS {
        int id PK
        int customer_id FK
        int watch_id FK
        datetime added_at
    }

    WATCH_CERTIFICATES {
        int id PK
        int watch_id FK
        int inventory_id FK
        string certificate_number UK
        string certificate_type
        date issue_date
        date expiry_date
        string issued_by
        string digital_certificate_url
    }

    WATCH_SERVICE_HISTORY {
        int id PK
        int inventory_id FK
        date service_date
        string service_type
        string performed_by
        decimal cost
        text description
        date next_recommended_service_date
    }
```

---

## Relational Cardinalities Summary

- **One-to-Many (`1:N`)**:
  - `BRANDS` to `WATCHES` (One brand produces multiple watch models)
  - `WATCH_CATEGORIES` to `WATCHES` (One category contains multiple watch models)
  - `WATCHES` to `INVENTORY` (One catalog reference maps to multiple physical serialized watches)
  - `BOUTIQUES` to `INVENTORY` (One boutique stocks multiple physical watch units)
  - `CUSTOMER_PROFILES` to `BOOKINGS` (One customer makes multiple reservations)
  - `ORDERS` to `ORDER_ITEMS` (One sales order contains one or more ordered timepieces)
  - `INVENTORY` to `WATCH_SERVICE_HISTORY` (One serialized watch accumulates multiple maintenance records)
- **One-to-One (`1:1`)**:
  - `USERS` to `CUSTOMER_PROFILES` (Unique client profile per customer user)
  - `USERS` to `STAFF` (Unique employee credentials per staff member)
- **Many-to-Many (`M:N`) Bridge Tables**:
  - `CUSTOMER_PROFILES` to `WATCHES` via `WISHLIST_ITEMS` (Unique composite key `[customer_id, watch_id]`)
  - `ORDERS` to `WATCHES` via `ORDER_ITEMS`
