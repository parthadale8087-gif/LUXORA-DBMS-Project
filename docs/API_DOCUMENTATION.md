# LUXORA — REST API Documentation

Base URL: `http://localhost:5001/api`

All protected endpoints require an `Authorization: Bearer <JWT_TOKEN>` header.

---

## 1. Authentication (`/api/auth`)

### `POST /api/auth/register`
- **Access**: Public
- **Request Body**:
```json
{
  "fullName": "Alexander Vane",
  "email": "alexander.vane@luxora.com",
  "password": "Luxora2026!",
  "confirmPassword": "Luxora2026!",
  "phone": "+41 22 555 0199",
  "address": "Rue du Rhône 42",
  "city": "Geneva",
  "state": "GE",
  "pinCode": "1204"
}
```
- **Response `201 Created`**: Returns `{ success: true, message: "...", token: "...", user: {...} }`

### `POST /api/auth/login`
- **Access**: Public
- **Request Body**:
```json
{
  "email": "admin@luxora.com",
  "password": "Luxora2026!"
}
```
- **Response `200 OK`**: Returns `{ success: true, token: "...", user: { id: 1, email: "...", role: "admin", name: "..." } }`

### `GET /api/auth/me`
- **Access**: Authenticated (`customer`, `admin`, `staff`)
- **Response `200 OK`**: Returns current session profile.

---

## 2. Luxury Watches (`/api/watches`)

### `GET /api/watches`
- **Access**: Public
- **Query Parameters**:
  - `page`, `limit` (pagination)
  - `search` (model, reference, brand)
  - `brandId`, `categoryId`
  - `minPrice`, `maxPrice`
  - `movement` (Automatic, Manual-wind, Tourbillon, Spring Drive, Quartz)
  - `gender` (Men, Women, Unisex)
  - `sortBy` (`price_asc`, `price_desc`, `newest`, `popular`)
  - `featured` (`true`), `limited` (`true`)

### `GET /api/watches/:id`
- **Access**: Public
- **Response `200 OK`**: Returns watch details, gallery images, boutique vault availability, certificates, and related timepieces.

### `POST /api/watches`
- **Access**: Admin only
- **Payload**: Full watch specification (Brand ID, Category ID, Model Name, Reference Number, Price, Movement, Materials, Dimensions, Complications, Primary Image URL, etc.)

### `PUT /api/watches/:id`
- **Access**: Admin only
- **Payload**: Fields to update.

### `DELETE /api/watches/:id`
- **Access**: Admin only
- **Behavior**: Deactivates watch in catalog while preserving historical booking and purchase integrity.

---

## 3. Brand Management (`/api/brands`)

- `GET /api/brands`: Returns all watch manufacture houses with watch count and available stock.
- `GET /api/brands/:id`: Brand details and associated catalog watches.
- `POST /api/brands`: Add luxury brand (Admin).
- `PUT /api/brands/:id`: Update brand specifications or active status (Admin).

---

## 4. Category Management (`/api/categories`)

- `GET /api/categories`: Returns all watch complication categories with model counts.
- `POST /api/categories`: Add watch category (Admin).
- `PUT /api/categories/:id`: Update category metadata (Admin).

---

## 5. Serialized Inventory (`/api/inventory`)

- `GET /api/inventory`: Filter by `boutiqueId`, `status`, `brandId`, `watchId`, `search` (Admin, Staff).
- `POST /api/inventory`: Add individual serialized watch into boutique vault (Admin).
- `PUT /api/inventory/:id`: Update stock item condition, boutique location, or status (Admin, Staff).
- `GET /api/inventory/summary`: Aggregated stock counts grouped by brand and boutique.
- `GET /api/inventory/transactions`: Movement and audit log for physical watch serial numbers.

---

## 6. Reservations & Bookings (`/api/bookings`)

- `POST /api/bookings`: Create luxury reservation / viewing request (Authenticated Customer).
- `GET /api/bookings`: Get bookings (Customers see personal bookings; Admin and Staff see all or boutique bookings).
- `GET /api/bookings/:id`: Retrieve single booking dossier with status history.
- `PUT /api/bookings/:id/status`: Update status (`confirmed`, `rejected`, `completed`, `cancelled`) with inventory allocation (Admin, Staff).
- `POST /api/bookings/:id/cancel`: Safely cancel booking and restore physical inventory unit.
- `PUT /api/bookings/:id/assign-staff`: Assign specialist staff member to client booking.

---

## 7. Boutique Appointments (`/api/appointments`)

- `GET /api/appointments`: List appointments with filters.
- `POST /api/appointments`: Schedule VIP private consultation.
- `PUT /api/appointments/:id`: Update appointment status or assign specialist.
- `DELETE /api/appointments/:id`: Cancel appointment.

---

## 8. Orders & Sales (`/api/orders`)

- `POST /api/orders`: Place luxury watch order with inventory allocation.
- `GET /api/orders`: List sales orders.
- `GET /api/orders/:id`: Full order invoice details with watch items and payment status.
- `PUT /api/orders/:id/status`: Update order status (when completed, marks inventory sold).

---

## 9. Payments & Financial Ledger (`/api/payments`)

- `GET /api/payments`: Audit ledger of all settled transactions, wire transfers, and authorizations.
- `POST /api/payments/simulate`: Triggers simulated ACID payment transaction for DBMS testing.

---

## 10. Staff Portal Endpoints (`/api/staff`)

- `GET /api/staff`: List boutique staff specialists (Admin).
- `POST /api/staff`: Register new staff member (Admin).
- `GET /api/staff/assigned-bookings`: Bookings assigned to logged-in specialist.
- `GET /api/staff/assigned-appointments`: Appointments assigned to specialist.
- `POST /api/staff/handover`: Atomic fulfillment protocol (transitions booking to completed, marks inventory unit sold, and writes transaction log).

---

## 11. Reports & Analytics (`/api/reports`)

### `GET /api/reports`
- **Access**: Admin only
- **Query Parameters**:
  - `type`: `inventory`, `brand-wise`, `bookings`, `customers`, `monthly-revenue`, `popular-watches`, `available-stock`, `sold-watches`, `staff-performance`, `service-history`
  - `format`: `csv` (returns direct downloadable CSV stream) or omit for JSON
  - `startDate`, `endDate`, `search`, `page`, `limit`
