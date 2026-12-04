# LUXORA — Project Setup & Evaluation Guide

This guide provides step-by-step instructions for running, testing, and evaluating the **LUXORA — Luxury Watch Booking & Management System**.

---

## 💻 Environment Requirements

- **Operating System**: macOS, Linux, or Windows (WSL recommended)
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **MySQL Server**: v8.0 or v8.4+ (Standard local installation or Docker container)

---

## ⚙️ Step 1: Database Initialization

1. Verify MySQL is active and running:
```bash
mysqladmin -u root status
```

2. Seed the database with the provided SQL script:
```bash
cd backend
npm run seed
```
This automated seed runner executes:
- `database/schema.sql`: Drops and recreates the 21 normalized tables in `luxora_db`.
- `database/views.sql`: Compiles the 6 analytical views.
- `database/triggers.sql`: Registers the 4 inventory and status transition triggers.
- `database/procedures.sql`: Registers the 5 stored procedures.
- `database/seed.sql`: Populates realistic haute horlogerie data: 12 brands, 10 categories, 42 watches, 4 boutiques, 38 serialized physical inventory items, 15 VIP customers, 5 staff specialists, 1 admin, bookings, appointments, orders, and payments.

*Alternative manual seeding (using mysql CLI directly):*
```bash
mysql -u root < database/schema.sql
mysql -u root luxora_db < database/views.sql
mysql -u root luxora_db < database/triggers.sql
mysql -u root luxora_db < database/procedures.sql
mysql -u root luxora_db < database/seed.sql
```

---

## 📦 Step 2: Dependencies Installation

Install dependencies across the workspace:
```bash
# In workspace root:
npm install

# In backend:
cd backend && npm install

# In frontend:
cd ../frontend && npm install
```

---

## 🌐 Step 3: Environment Configuration

Backend `.env` file (`backend/.env`):
```ini
PORT=5001
NODE_ENV=development

# MySQL Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=luxora_db

# Security & Session Tokens
JWT_SECRET=luxora_ultra_luxury_horology_jwt_secret_key_2026_dbms_academic
JWT_EXPIRES_IN=7d
```

> **Note on Port 5001**: macOS AirPlay Receiver reserves port 5000 by default. LUXORA backend is explicitly configured on port `5001`, and Vite proxies `/api` directly to `http://localhost:5001`.

---

## 🚀 Step 4: Running the Applications

### Option A: Run Both Concurrently (Recommended)
From the project root:
```bash
npm run dev
```

### Option B: Run in Separate Terminals
```bash
# Terminal 1 - Backend API:
cd backend
npm run dev
# Expected output:
# ✓ Successfully connected to MySQL database: luxora_db
# Server running on http://localhost:5001

# Terminal 2 - Frontend Client:
cd frontend
npm run dev
# Expected output:
# VITE ready in ... ms
# ➜ Local: http://localhost:5173/
```

---

## 🔑 Step 5: Demo Evaluation Logins

Open `http://localhost:5173/login` in your browser:

### 1. Administrator Persona
- **Email**: `admin@luxora.com`
- **Password**: `Luxora2026!`
- **What to Evaluate**:
  - Real-time Analytics Dashboard with Recharts (All figures dynamically computed via SQL).
  - Timepiece Management (CRUD, filter, search, activate/deactivate).
  - Brand & Category Management.
  - Physical Inventory Vault (Serial numbers, condition grade, audit trail).
  - Booking & Viewing Management (Confirm reservation, lock inventory, assign staff).
  - Financial Ledger & Simulated Payment trigger.
  - Executive Reports (10 distinct report types with date filtering and CSV export).

### 2. Specialist Staff Persona
- **Email**: `staff.geneva@luxora.com`
- **Password**: `Luxora2026!`
- **What to Evaluate**:
  - Assigned VIP Reservations and Appointments.
  - Watch Handover Protocol: Select confirmed reservation, verify serial number, and click "Fulfill Handover" to execute atomic SQL transaction marking inventory unit `sold`.
  - Clienteling Patron Lookup.
  - Atelier Service & Maintenance logging.

### 3. VIP Patron Persona
- **Email**: `alexander.vane@luxora.com`
- **Password**: `Luxora2026!`
- **What to Evaluate**:
  - Browse luxury catalog with multi-facet filters (Movement, Price, Materials, Gender, Brand).
  - Book a Watch Reservation or schedule a Private Salon Consultation.
  - View personal dashboard: Active Bookings, Orders, Wishlist, and Invoice viewer.

---

## 🧪 Step 6: Verifying SQL Academic Requirements

Execute the 27 sample and verification queries:
```bash
mysql -u root luxora_db < database/sample_queries.sql
```

Verify build integrity:
```bash
# Test backend TypeScript compilation:
cd backend && npm run build

# Test frontend Vite & TypeScript build:
cd ../frontend && npm run build
```
*(Both should exit with code 0 and zero warnings.)*
