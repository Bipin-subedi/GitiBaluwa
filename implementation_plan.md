# Construction Services Platform — Base Implementation Plan (v2)

A full-stack web platform where users can **order construction materials** and **hire vehicles/machines** (trucks, excavators, etc.) from **multiple vendors**. Built with React (frontend), Node.js/Express (backend), and PostgreSQL (database).

---

## Platform Overview

| Layer | Technology |
|-------|-----------|
| Frontend | React + React Router + Axios |
| Backend | Node.js + Express.js |
| Database | PostgreSQL |
| Auth | JWT (JSON Web Tokens) |
| Real-time | Socket.IO (WebSockets) |
| Maps | Leaflet.js + OpenStreetMap (free, no API key) |
| File Storage | Local/Multer (Phase 1) → Cloud (Phase 2) |
| Payment | Phase 2 (Stripe / eSewa) |

---

## Decisions Confirmed ✅

| Question | Answer |
|----------|--------|
| Payment Gateway | Phase 2 |
| Delivery + Map | ✅ Yes — address, estimated date, vendor location on map |
| Driver/Operator | ✅ Included with vehicle hire |
| Vendor Model | ✅ Multi-vendor / multi-supplier |
| User Roles | ✅ Customer, Vendor, Admin, Super Admin |
| Real-time Updates | ✅ Phase 1 via WebSockets (Socket.IO) |

---

## User Roles & Permissions

| Role | Permissions |
|------|------------|
| **Customer** | Browse, order materials, hire vehicles, track orders on map, negotiate/chat |
| **Vendor** | List & manage own materials/vehicles, manage their orders & bookings, set location |
| **Admin** | Manage all vendors, users, orders, and platform content |
| **Super Admin** | Everything Admin does + manage Admins, platform settings, analytics |

---

## Core Features (Phase 1)

1. **Auth & Roles** — Register/Login with role-based JWT access
2. **Multi-Vendor Catalog** — Browse materials & vehicles listed by multiple vendors
3. **Delivery Map** — Customer sees vendor location on map to assess distance & negotiate
4. **Material Ordering** — Cart, checkout, delivery address, estimated date
5. **Vehicle/Machine Hiring** — Book with driver included, date range, purpose
6. **Real-time Order Tracking** — WebSocket status updates (pending → confirmed → en-route → delivered)
7. **Vendor Dashboard** — Vendors manage their listings, view incoming orders
8. **Admin Panel** — Manage vendors, users, flag/approve listings
9. **Super Admin Panel** — Manage admins, platform-wide settings

---

## 🗄️ DATABASE — PostgreSQL Schema

### Users & Auth

```sql
users
  id, name, email, password_hash, phone, role (customer|vendor|admin|superadmin),
  is_active, is_verified, created_at, updated_at

vendor_profiles
  id, user_id (FK), business_name, business_address,
  lat, lng,                          -- vendor map location
  description, logo_url,
  is_approved,                       -- admin approves vendor
  rating_avg, rating_count,
  created_at, updated_at
```

### Catalog

```sql
categories
  id, name, type (material|vehicle), icon_url, created_at

materials
  id, vendor_id (FK → vendor_profiles), category_id (FK),
  name, description, unit (kg|bag|ton|piece|m3),
  price_per_unit, stock_quantity, image_url,
  is_available, created_at, updated_at

vehicles
  id, vendor_id (FK → vendor_profiles), category_id (FK),
  name, description, type (truck|excavator|crane|loader|bulldozer|mixer),
  rate_per_day, driver_included (default true),
  availability_status (available|booked|maintenance),
  image_url, created_at, updated_at
```

### Orders & Bookings

```sql
material_orders
  id, customer_id (FK → users), vendor_id (FK → vendor_profiles),
  status (pending|confirmed|preparing|dispatched|delivered|cancelled),
  delivery_address, delivery_lat, delivery_lng,
  estimated_delivery_date, total_amount,
  notes,                             -- customer negotiation notes
  created_at, updated_at

material_order_items
  id, order_id (FK), material_id (FK),
  quantity, price_at_order, subtotal

vehicle_bookings
  id, customer_id (FK → users), vendor_id (FK → vendor_profiles),
  vehicle_id (FK), purpose, notes,
  start_date, end_date, total_days, rate_per_day, total_amount,
  delivery_address, delivery_lat, delivery_lng,
  status (pending|confirmed|active|completed|cancelled),
  created_at, updated_at
```

### Real-time & Reviews

```sql
order_status_logs
  id, entity_type (material_order|vehicle_booking), entity_id,
  old_status, new_status, changed_by (FK → users),
  note, created_at                   -- feeds WebSocket events

reviews
  id, customer_id (FK), vendor_id (FK), entity_type, entity_id,
  rating (1-5), comment, created_at
```

---

## ⚙️ BACKEND — Node.js + Express

### Project Structure

```
/backend
  /src
    /config
      db.js                  → PostgreSQL pool (pg)
      socket.js              → Socket.IO server setup
    /middleware
      auth.js                → JWT verify + role guard
      error.js               → global error handler
      upload.js              → Multer file handler
    /models                  → SQL query helpers per table
    /controllers             → business logic per feature
    /routes                  → Express routers
    /sockets
      orderEvents.js         → emit order/booking status changes
    /utils
      geoUtils.js            → distance calculation (Haversine)
      pagination.js
  server.js
  package.json
  .env
```

### Key npm Dependencies

```
express, pg, bcryptjs, jsonwebtoken, socket.io,
multer, cors, dotenv, express-validator, morgan
```

### API Routes

#### Auth
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register (role in body) |
| POST | `/api/auth/login` | Public | Login, returns JWT |
| GET | `/api/auth/me` | Auth | Current user + profile |
| POST | `/api/auth/logout` | Auth | Invalidate session |

#### Vendor
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/vendors` | Public | List approved vendors (with lat/lng) |
| GET | `/api/vendors/:id` | Public | Vendor detail + location |
| POST | `/api/vendors/profile` | Vendor | Create/update own profile & location |
| GET | `/api/vendors/:id/materials` | Public | Materials by vendor |
| GET | `/api/vendors/:id/vehicles` | Public | Vehicles by vendor |

#### Materials
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/materials` | Public | List all (filter: category, vendor, price) |
| GET | `/api/materials/:id` | Public | Detail + vendor location |
| POST | `/api/materials` | Vendor | Add listing |
| PUT | `/api/materials/:id` | Vendor (own) | Update listing |
| DELETE | `/api/materials/:id` | Vendor (own) | Delete listing |

#### Vehicles
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/vehicles` | Public | List all (filter: type, vendor, availability) |
| GET | `/api/vehicles/:id` | Public | Detail + vendor location + driver info |
| POST | `/api/vehicles` | Vendor | Add vehicle |
| PUT | `/api/vehicles/:id` | Vendor (own) | Update vehicle |
| DELETE | `/api/vehicles/:id` | Vendor (own) | Delete vehicle |

#### Material Orders
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/orders/materials` | Customer | Place order (with delivery coords) |
| GET | `/api/orders/materials` | Customer | My orders |
| GET | `/api/orders/materials/:id` | Customer/Vendor | Order detail |
| PATCH | `/api/orders/materials/:id/cancel` | Customer | Cancel |
| PATCH | `/api/orders/materials/:id/status` | Vendor | Update status → triggers WebSocket |

#### Vehicle Bookings
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/bookings/vehicles` | Customer | Create booking |
| GET | `/api/bookings/vehicles` | Customer | My bookings |
| GET | `/api/bookings/vehicles/:id` | Customer/Vendor | Booking detail |
| PATCH | `/api/bookings/vehicles/:id/cancel` | Customer | Cancel |
| PATCH | `/api/bookings/vehicles/:id/status` | Vendor | Update status → triggers WebSocket |

#### Admin
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/admin/vendors` | Admin | All vendors |
| PATCH | `/api/admin/vendors/:id/approve` | Admin | Approve/reject vendor |
| GET | `/api/admin/users` | Admin | All users |
| PATCH | `/api/admin/users/:id/status` | Admin | Activate/deactivate user |
| GET | `/api/admin/orders` | Admin | All material orders |
| GET | `/api/admin/bookings` | Admin | All bookings |

#### Super Admin
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/superadmin/admins` | SuperAdmin | List all admins |
| POST | `/api/superadmin/admins` | SuperAdmin | Promote user to admin |
| DELETE | `/api/superadmin/admins/:id` | SuperAdmin | Demote admin |
| GET | `/api/superadmin/stats` | SuperAdmin | Platform-wide analytics |

### WebSocket Events (Socket.IO)

```
Server → Client:
  order:status_updated    { orderId, newStatus, timestamp }
  booking:status_updated  { bookingId, newStatus, timestamp }
  vendor:new_order        { orderId, customerName, items }  (notify vendor)

Client → Server:
  join:order_room         { orderId }    (customer subscribes to their order)
  join:vendor_room        { vendorId }   (vendor subscribes to their dashboard)
```

---

## 🎨 FRONTEND — React

### Project Structure

```
/frontend
  /src
    /api
      axiosConfig.js         → base Axios + JWT interceptor
      auth.api.js
      vendors.api.js
      materials.api.js
      vehicles.api.js
      orders.api.js
      bookings.api.js
      admin.api.js
    /assets
    /components
      /common
        Navbar.jsx            → role-aware nav links
        Footer.jsx
        Button.jsx, Input.jsx, Modal.jsx
        Loader.jsx, Badge.jsx (status colors)
        MapView.jsx           → Leaflet map component (reusable)
      /materials
        MaterialCard.jsx
        MaterialFilter.jsx
        CartItem.jsx
      /vehicles
        VehicleCard.jsx
        VehicleFilter.jsx
        BookingForm.jsx       → date picker, purpose, address
      /orders
        OrderCard.jsx
        OrderStatusTimeline.jsx  → real-time status steps
        DeliveryMap.jsx          → shows vendor pin + delivery pin
      /vendor
        VendorCard.jsx
        VendorLocationForm.jsx   → set lat/lng on map
      /admin
        DataTable.jsx
        StatusToggle.jsx
    /context
      AuthContext.jsx         → JWT, user, role
      CartContext.jsx         → material cart state
      SocketContext.jsx       → Socket.IO connection
    /hooks
      useAuth.js
      useSocket.js            → listen to order events
      useGeolocation.js
    /pages
      /auth
        LoginPage.jsx
        RegisterPage.jsx      → role selection (customer|vendor)
      /public
        HomePage.jsx          → hero, featured vendors, categories
        MaterialsPage.jsx     → browse + filter + vendor map pins
        MaterialDetailPage.jsx → detail + vendor location map + add to cart
        VehiclesPage.jsx      → browse + filter + availability
        VehicleDetailPage.jsx → detail + vendor location + booking form
        VendorsPage.jsx       → all vendors on a map
        VendorProfilePage.jsx → vendor info + listings
      /customer
        DashboardPage.jsx
        CartPage.jsx
        CheckoutPage.jsx      → delivery address (map pin drop)
        OrderHistoryPage.jsx
        OrderDetailPage.jsx   → real-time status timeline + delivery map
        BookingHistoryPage.jsx
        BookingDetailPage.jsx → real-time status + vendor location
      /vendor
        VendorDashboardPage.jsx
        VendorMaterialsPage.jsx    → CRUD own materials
        VendorVehiclesPage.jsx     → CRUD own vehicles
        VendorOrdersPage.jsx       → incoming orders + update status
        VendorBookingsPage.jsx     → incoming bookings + update status
        VendorSettingsPage.jsx     → profile, location pin on map
      /admin
        AdminDashboardPage.jsx
        ManageVendorsPage.jsx      → approve/reject vendors
        ManageUsersPage.jsx
        ManageOrdersPage.jsx
        ManageBookingsPage.jsx
      /superadmin
        SuperAdminDashboardPage.jsx
        ManageAdminsPage.jsx
        PlatformStatsPage.jsx
    /routes
      ProtectedRoute.jsx      → redirect if not logged in
      RoleRoute.jsx           → redirect if wrong role
    /utils
      formatDate.js, formatPrice.js
      calcBookingTotal.js, distanceCalc.js
    App.jsx
    main.jsx
```

### Pages & Routes

| Route | Page | Access |
|-------|------|--------|
| `/` | HomePage | Public |
| `/materials` | MaterialsPage | Public |
| `/materials/:id` | MaterialDetailPage + Vendor Map | Public |
| `/vehicles` | VehiclesPage | Public |
| `/vehicles/:id` | VehicleDetailPage + Vendor Map | Public |
| `/vendors` | VendorsPage (map view) | Public |
| `/vendors/:id` | VendorProfilePage | Public |
| `/login` | LoginPage | Public |
| `/register` | RegisterPage | Public |
| `/cart` | CartPage | Customer |
| `/checkout` | CheckoutPage (map pin drop) | Customer |
| `/dashboard` | CustomerDashboard | Customer |
| `/orders` | OrderHistoryPage | Customer |
| `/orders/:id` | OrderDetailPage + live status | Customer |
| `/bookings` | BookingHistoryPage | Customer |
| `/bookings/:id` | BookingDetailPage + live status | Customer |
| `/vendor/dashboard` | VendorDashboard | Vendor |
| `/vendor/materials` | VendorMaterials CRUD | Vendor |
| `/vendor/vehicles` | VendorVehicles CRUD | Vendor |
| `/vendor/orders` | VendorOrders | Vendor |
| `/vendor/bookings` | VendorBookings | Vendor |
| `/vendor/settings` | VendorSettings + location | Vendor |
| `/admin` | AdminDashboard | Admin |
| `/admin/vendors` | ManageVendors | Admin |
| `/admin/users` | ManageUsers | Admin |
| `/admin/orders` | ManageOrders | Admin |
| `/superadmin` | SuperAdminDashboard | SuperAdmin |
| `/superadmin/admins` | ManageAdmins | SuperAdmin |
| `/superadmin/stats` | PlatformStats | SuperAdmin |

### Map Integration (Leaflet.js + OpenStreetMap)

Used in **3 key places**:

| Where | Purpose |
|-------|---------|
| Material/Vehicle Detail page | Show vendor location pin → customer sees distance, decides to negotiate |
| Checkout page | Customer drops a pin for delivery address |
| Order Detail page | Shows route: vendor pin → delivery pin |

---

## Development Phases

```mermaid
gantt
  title Construction Platform — Development Roadmap
  dateFormat  YYYY-MM-DD
  section Phase 1 — Core
    DB Schema & Migrations       :p1a, 2026-08-05, 3d
    Auth (all 4 roles) + JWT     :p1b, after p1a, 4d
    Socket.IO Setup              :p1c, after p1b, 2d
    Vendor Profile + Location    :p1d, after p1b, 3d
    Materials API + Vendor CRUD  :p1e, after p1d, 4d
    Vehicles API + Vendor CRUD   :p1f, after p1d, 4d
    Orders API + WebSocket emit  :p1g, after p1e, 4d
    Bookings API + WebSocket     :p1h, after p1f, 3d
    Admin APIs (approve/manage)  :p1i, after p1g, 3d
    SuperAdmin APIs              :p1j, after p1i, 2d
    Frontend Auth + Roles        :p1k, after p1b, 3d
    Frontend Public Pages + Maps :p1l, after p1k, 5d
    Frontend Customer Flow       :p1m, after p1l, 5d
    Frontend Vendor Dashboard    :p1n, after p1m, 4d
    Frontend Admin Panels        :p1o, after p1n, 3d
    Real-time UI (Socket events) :p1p, after p1o, 3d
  section Phase 2 — Expand
    Payment Integration (Stripe/eSewa) :p2a, after p1p, 5d
    Chat / Negotiation Feature         :p2b, after p1p, 5d
    Reviews & Ratings                  :p2c, after p2a, 3d
    Analytics Dashboard                :p2d, after p2a, 4d
    Push Notifications                 :p2e, after p2b, 3d
```

---

## Verification Plan

### Backend
- Jest + Supertest for all endpoint unit tests
- Role-based access: confirm customer can't access vendor/admin routes
- WebSocket: confirm status change emits correct room event
- Geo: verify Haversine distance calculation in `geoUtils.js`

### Frontend
- Test all route guards (`ProtectedRoute`, `RoleRoute`)
- Verify Leaflet map renders vendor pin correctly
- Test Socket.IO listener updates OrderStatusTimeline in real time
- Verify cart persists across page navigations (CartContext)

### Integration
- **Customer flow**: Register → Browse → View Vendor on Map → Add to Cart → Drop Pin Checkout → Real-time Order Tracking
- **Vendor flow**: Register → Create Profile + Set Location → Add Materials/Vehicles → Receive Order → Update Status
- **Admin flow**: Login → Approve Vendor → Monitor All Orders

---

> [!NOTE]
> **Phase 2** will add: Payment (Stripe/eSewa), in-app negotiation/chat, reviews & ratings, push notifications, and advanced analytics.

> [!TIP]
> Start backend with `pg-migrate` or raw SQL migration files in a `/migrations` folder so schema changes are tracked and reversible.
