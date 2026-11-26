# GitiBaluwa 

## 1. Project Overview
**GitiBaluwa** is a fullstack web marketplace designed to bridge the gap between building contractors/individuals and local stone quarries/suppliers in Pokhara Valley.
It digitizes the traditional offline process of ordering construction materials (sand, aggregate/giti, cement, steel rebar, and bricks) with cash-on-delivery and direct dispatch tracking.

---

## 2. Technology Stack & Justification (Viva Answers)
- **Frontend**: React (Vite), React Router v6, Axios, CSS Modules.
  - *Why React?* Component reusability, fast single-page app (SPA) performance, clear separation of UI concerns.
- **Backend**: Node.js & Express.
  - *Why Express?* Lightweight, standard RESTful architecture, easy to test endpoints with Postman or curl.
- **Database**: SQLite (`backend/gitibaluwa.db`) via Node's native `node:sqlite`.
  - *Why SQLite?* Serverless, zero-configuration, lightweight, and completely portable across developer machines without needing external database server installation.

---

## 3. Database Architecture (5 Core Tables)
1. **`users`**: Stores user authentication data (`id`, `name`, `email`, `password_hash`, `role`: `customer`, `vendor`, `admin`).
2. **`vendor_profiles`**: Stores quarry / business info (`business_name`, `location`, `phone`, `is_approved`).
3. **`materials`**: Construction material catalog (`name`, `category`, `price_per_unit`, `unit`, `stock_quantity`, `location`).
4. **`orders`**: Customer site requisition orders (`customer_id`, `vendor_id`, `delivery_address`, `total_amount`, `status`).
5. **`order_items`**: Line items of each order (`order_id`, `material_name`, `quantity`, `price_per_unit`, `subtotal`).

---

## 4. The 3 Core Roles & Workflows

### Role 1: Customer (Contractor / Home Builder)
- **Login**: `customer@gitibaluwa.com` / `password123`
- **Actions**:
  1. Browse Sand, Giti, Cement on `/materials`.
  2. Add items to cart.
  3. Checkout at `/checkout`: Enter site address, contact number, and select Cash on Delivery.
  4. Track order status on `/dashboard` and `/orders`.

### Role 2: Quarry Supplier (Vendor)
- **Login**: `vendor@gitibaluwa.com` / `password123`
- **Actions**:
  1. Access Merchant Portal at `/vendor/dashboard`.
  2. View incoming site requisitions.
  3. Update order status: Click `Confirm` $\rightarrow$ `Dispatch` $\rightarrow$ `Deliver`.

### Role 3: Platform Administrator (Admin)
- **Login**: `admin@gitibaluwa.com` / `password123`
- **Actions**:
  1. View platform summary statistics at `/admin/dashboard`.
  2. Approve or revoke quarry merchant registrations.
  3. Activate or suspend user accounts.
  4. Audit platform-wide orders.

---

## 5. How to Run for Demo
In project root `c:\Bipin_js\gitibaluwa`:

```powershell
# 1. Start Backend Server (runs on http://localhost:5000)
npm run server

# 2. Start Frontend UI (runs on http://localhost:5173)
npm run dev
```
