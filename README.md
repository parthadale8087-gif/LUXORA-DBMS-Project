# LUXORA — Luxury Watch Booking & Management System

> **"Experience Time. Experience Luxury."**  
> An enterprise-grade, full-stack database management academic project meticulously designed exclusively for haute horlogerie and luxury watch retail operations.

---

## 🌟 Executive Overview

**LUXORA** is a bespoke luxury watch booking, inventory curation, and salon management platform built to showcase advanced Database Management System (DBMS) concepts. Developed specifically for luxury watch houses (Rolex, Patek Philippe, Audemars Piguet, Richard Mille, Vacheron Constantin, and more), LUXORA avoids generic e-commerce tropes, delivering high-touch VIP clienteling, serialized vault inventory management, ACID transactions with row-level locking (`FOR UPDATE`), stored procedures, triggers, views, and an analytical dashboard powered strictly by live SQL queries.

---

## 🏗️ Technology Stack & Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                   React 18 + Vite (SPA)                    │
│      TypeScript • Tailwind CSS • Lucide React • Recharts    │
└──────────────────────────────┬──────────────────────────────┘
                               │ HTTP / REST / JWT
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                 Node.js + Express.js API                    │
│        TypeScript • Zod Validation • Bcrypt • JWT           │
└──────────────────────────────┬──────────────────────────────┘
                               │ Connection Pool (mysql2/promise)
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                 MySQL 8.4+ Database Engine                  │
│   21 Tables (3NF) • 6 Views • 4 Triggers • 5 Stored Procs   │
│   ACID Transactions • Row-Level Locking (FOR UPDATE)        │
└─────────────────────────────────────────────────────────────┘
```

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, Lucide React, Recharts, React Router v6.
- **Backend**: Node.js, Express.js, TypeScript, mysql2/promise, Zod validation, JWT, Bcrypt.
- **Database**: MySQL 8.0+ / 8.4 (`luxora_db`), 21 normalized tables in Third Normal Form (3NF), foreign key referential integrity with cascading guards, indexes, stored procedures, triggers, and analytical views.

---

## 🎨 Luxury Brand Identity & Color Palette

- **Primary Black**: `#0B0B0B` (Deep luxury noir)
- **Secondary Charcoal**: `#171717` (Surface elegance)
- **Champagne Gold**: `#C8A96B` (Horological gold accent)
- **Luxury White**: `#F7F5F0` (Dial parchment text)
- **Dark Gray**: `#292929` (Subtle borders)
- **Light Gray**: `#E5E5E5` (Secondary text)

---

## 👥 User Roles & Demo Credentials

LUXORA features full Role-Based Access Control (RBAC) enforced both at the database level and API middleware.

| Role | Email | Password | Scope & Privileges |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@luxora.com` | `Luxora2026!` | Global oversight: Watches, brands, categories, inventory, staff, bookings, orders, financial ledger, and executive SQL reports. |
| **Specialist Staff** | `staff.geneva@luxora.com` | `Luxora2026!` | Salon operations: Assigned client bookings, private appointments, clienteling lookup, and watch handover fulfillment (`sold`). |
| **VIP Customer** | `alexander.vane@luxora.com` | `Luxora2026!` | VIP Patron: Browse catalog, search & multi-facet filter, book boutique reservations, schedule appointments, track orders, wishlist. |

*Additional VIP customers pre-seeded: `eleanor.vanderbilt@luxora.com`, `marcus.aurelius@luxora.com` with same password `Luxora2026!`.*

---

## 🔑 Key DBMS Technical Features

1. **Strict 3NF Relational Architecture**: 21 interconnected tables with explicit primary keys, composite keys, unique constraints (e.g. watch reference numbers, physical serial numbers, booking references), and foreign key cascades.
2. **ACID Concurrency & Row-Level Locking**: Booking confirmation and watch handover procedures utilize `START TRANSACTION` with `SELECT ... FOR UPDATE` to eliminate race conditions, ensuring a physical timepiece cannot be double-booked or oversold.
3. **Automated Database Triggers**:
   - `trg_booking_status_history`: Logs state transitions into an audit ledger.
   - `trg_inventory_reservation`: Automatically locks inventory unit status to `reserved` upon booking confirmation.
   - `trg_booking_cancellation_restore`: Reverts inventory status back to `available` when a booking is cancelled.
   - `trg_inventory_movement_log`: Logs all status transitions into `inventory_transactions`.
4. **Stored Procedures**:
   - `book_luxury_watch`: Atomic booking creation with availability validation.
   - `cancel_watch_booking`: Safely cancels booking and releases vault inventory.
   - `get_customer_booking_history`: Joins customer profile with watch specifications.
   - `generate_monthly_revenue`: Financial rollup aggregated by month and year.
   - `get_inventory_summary`: Stock breakdown by boutique and brand.
5. **Analytical Views**:
   - `available_watches_view`
   - `booking_details_view`
   - `customer_booking_history_view`
   - `monthly_revenue_view`
   - `inventory_summary_view`
   - `popular_watches_view`
6. **Executive Reporting Engine**: Real-time CSV export and pagination across 10 analytical reports directly derived from database queries.

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js** v18+ and **npm** v9+
- **MySQL** 8.0+ running locally (default: `localhost:3306`, user: `root`, no password or configure via `.env`)

### 2. Database Setup & Seeding
From the repository root:
```bash
# Populate schema, views, triggers, stored procedures, and 42+ luxury watches
cd backend
npm run seed
```

### 3. Launch Development Servers
You can run both backend and frontend concurrently from the project root:
```bash
# From workspace root:
npm run dev
```

Or run them individually in separate terminal sessions:
```bash
# Terminal 1: Backend API (Port 5001)
cd backend
npm run dev

# Terminal 2: Frontend App (Port 5173)
cd frontend
npm run dev
```

### 4. Access the Application
- **Frontend URL**: [http://localhost:5173](http://localhost:5173)
- **Backend API URL**: [http://localhost:5001](http://localhost:5001)
- **API Health Check**: [http://localhost:5001/api/health](http://localhost:5001/api/health)

---

## 📁 Repository Directory Structure

```
WATCH-DBMS/
├── README.md                      # Master documentation
├── package.json                   # Root orchestrator scripts
├── docs/                          # Detailed DBMS documentation suite
│   ├── ER_DIAGRAM.md              # Visual Mermaid ER Diagram
│   ├── DATABASE_DESIGN.md         # 3NF Normalization & Schema Specification
│   ├── API_DOCUMENTATION.md       # Comprehensive REST API Reference
│   ├── SQL_QUERIES.md             # 27 Verified Academic SQL Queries
│   └── PROJECT_SETUP.md           # Setup, installation, and evaluation steps
├── database/                      # SQL source files
│   ├── schema.sql                 # 21 Table DDL Definitions
│   ├── views.sql                  # 6 Relational Views
│   ├── triggers.sql               # 4 Concurrency & Audit Triggers
│   ├── procedures.sql             # 5 Stored Procedures
│   ├── seed.sql                   # Comprehensive Realistic Luxury Seed Data
│   └── sample_queries.sql         # 27 Production Queries
├── backend/                       # Node.js + Express + TypeScript API
│   ├── src/
│   │   ├── config/                # Database pool connection
│   │   ├── controllers/           # 14 Specialized REST Controllers
│   │   ├── middleware/            # Auth, Role, Validation, Error Handlers
│   │   ├── routes/                # Route definitions
│   │   ├── utils/                 # Password hashing, JWT, Reference generators
│   │   └── server.ts              # Express application entrypoint
│   └── package.json
└── frontend/                      # React 18 + Vite + TypeScript Client
    ├── src/
    │   ├── components/            # Layouts, Badges, Modals, Spinners, Cards
    │   ├── context/               # AuthContext, ToastContext
    │   ├── pages/
    │   │   ├── public/            # Home, Collections, Details, Brands, Auth
    │   │   ├── customer/          # Dashboard, Profile, Bookings, Orders
    │   │   ├── admin/             # Analytics, Watches, Inventory, Reports
    │   │   └── staff/             # Dashboard, Appointments, Handover
    │   ├── services/              # Axios API service
    │   └── types/                 # Shared TypeScript interfaces
    └── package.json
```

---

## ⚖️ Academic Evaluation Highlights

- **Pure Luxury Watch Focus**: Zero generic commodities. All models represent real haute horlogerie calibres, reference numbers, and case complications.
- **Zero Mock Data in Dashboards**: All chart trends (monthly revenue, brand distribution, booking pipeline, inventory valuations) are aggregated dynamically using SQL `GROUP BY` and window functions.
- **Audit Trails**: Every physical watch movement is timestamped and recorded in `inventory_transactions`.

---

## 🚀 Cloud & Vercel Deployment

For complete instructions on deploying the React client to Vercel and provisioning a free cloud MySQL database, see:
- [Vercel & Cloud Deployment Guide](file:///Users/namo/WATCH-DBMS/docs/VERCEL_DEPLOYMENT_GUIDE.md)

*Engineered with precision for the DBMS Academic Curriculum.*
