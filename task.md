# Construction Platform — Development Task Checklist

> Track your progress as you build. Mark `[/]` when in progress, `[x]` when done.

---

## ⚙️ BACKEND — Node.js + Express + PostgreSQL

### 🗂️ Project Setup
- [ ] Initialize Node.js project (`npm init`)
- [ ] Install core dependencies: `express pg bcryptjs jsonwebtoken socket.io multer cors dotenv express-validator morgan`
- [ ] Set up folder structure: `/src/config`, `/controllers`, `/middleware`, `/models`, `/routes`, `/sockets`, `/utils`
- [ ] Create `.env` file with: `PORT`, `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`
- [ ] Set up `nodemon` for dev, configure `package.json` scripts
- [ ] Create `server.js` entry point with Express + Socket.IO init

---

### 🗄️ Database
- [ ] Create PostgreSQL database
- [ ] Create `/migrations` folder for SQL files
- [ ] Write migration: `users` table
- [ ] Write migration: `vendor_profiles` table (with `lat`, `lng`)
- [ ] Write migration: `categories` table
- [ ] Write migration: `materials` table
- [ ] Write migration: `vehicles` table
- [ ] Write migration: `material_orders` table
- [ ] Write migration: `material_order_items` table
- [ ] Write migration: `vehicle_bookings` table
- [ ] Write migration: `order_status_logs` table (WebSocket event feed)
- [ ] Write migration: `reviews` table
- [ ] Create seed file: categories, test users (all 4 roles), sample vendor, materials, vehicles
- [ ] Set up `db.js` with `pg` Pool, test connection on startup

---

### 🔐 Auth Module
- [ ] `POST /api/auth/register` — hash password, insert user, return JWT
  - [ ] Validate: name, email, password, role (`customer|vendor`)
  - [ ] Vendor registration → auto-create empty `vendor_profiles` row
- [ ] `POST /api/auth/login` — verify email + password, return JWT
- [ ] `GET /api/auth/me` — return current user + vendor profile (if vendor)
- [ ] `auth.js` middleware — verify JWT, attach `req.user`
- [ ] Role guard middleware — `requireRole('admin')`, `requireRole('superadmin')` etc.

---

### 🏪 Vendor Module
- [ ] `GET /api/vendors` — list all approved vendors (with `lat`, `lng`)
  - [ ] Filter: `?name=`, `?category=`
  - [ ] Pagination: `?page=` & `?limit=`
- [ ] `GET /api/vendors/:id` — vendor detail + stats
- [ ] `POST /api/vendors/profile` — vendor creates/updates own profile + location
- [ ] `GET /api/vendors/:id/materials` — materials listed by this vendor
- [ ] `GET /api/vendors/:id/vehicles` — vehicles listed by this vendor

---

### 🧱 Materials Module
- [ ] `GET /api/materials` — list all materials
  - [ ] Filters: `?category_id=`, `?vendor_id=`, `?min_price=`, `?max_price=`, `?search=`
  - [ ] Pagination
- [ ] `GET /api/materials/:id` — material detail + vendor info + vendor `lat/lng`
- [ ] `POST /api/materials` — vendor adds new material (with image upload via Multer)
  - [ ] Validate: name, category_id, unit, price_per_unit, stock_quantity
- [ ] `PUT /api/materials/:id` — vendor updates own material
- [ ] `DELETE /api/materials/:id` — vendor deletes own material
- [ ] Ownership check middleware (vendor can only edit their own listings)

---

### 🚛 Vehicles Module
- [ ] `GET /api/vehicles` — list all vehicles
  - [ ] Filters: `?type=`, `?vendor_id=`, `?availability_status=`, `?max_rate=`
  - [ ] Pagination
- [ ] `GET /api/vehicles/:id` — vehicle detail + vendor info + lat/lng
- [ ] `POST /api/vehicles` — vendor adds vehicle (with image upload)
  - [ ] Validate: name, type, rate_per_day, availability_status
- [ ] `PUT /api/vehicles/:id` — vendor updates own vehicle
- [ ] `DELETE /api/vehicles/:id` — vendor deletes own vehicle

---

### 📦 Material Orders Module
- [ ] `POST /api/orders/materials` — customer places order
  - [ ] Validate: items array, delivery_address, delivery_lat, delivery_lng
  - [ ] Calculate total from current material prices
  - [ ] Deduct stock quantity
  - [ ] Insert into `material_orders` + `material_order_items`
  - [ ] Emit `vendor:new_order` WebSocket event to vendor room
- [ ] `GET /api/orders/materials` — customer gets own orders (paginated)
- [ ] `GET /api/orders/materials/:id` — order detail with items + vendor info
- [ ] `PATCH /api/orders/materials/:id/cancel` — customer cancels (only if `pending`)
  - [ ] Restore stock quantity on cancel
- [ ] `PATCH /api/orders/materials/:id/status` — vendor updates status
  - [ ] Log change to `order_status_logs`
  - [ ] Emit `order:status_updated` WebSocket event to customer room

---

### 🚜 Vehicle Bookings Module
- [ ] `POST /api/bookings/vehicles` — customer books vehicle
  - [ ] Validate: vehicle_id, start_date, end_date, delivery_address, purpose
  - [ ] Check vehicle availability for date range
  - [ ] Calculate total_days × rate_per_day
  - [ ] Insert booking, set vehicle `availability_status = 'booked'`
  - [ ] Emit `vendor:new_booking` WebSocket event
- [ ] `GET /api/bookings/vehicles` — customer gets own bookings
- [ ] `GET /api/bookings/vehicles/:id` — booking detail + vehicle + vendor info
- [ ] `PATCH /api/bookings/vehicles/:id/cancel` — customer cancels (only if `pending`)
  - [ ] Restore vehicle availability
- [ ] `PATCH /api/bookings/vehicles/:id/status` — vendor updates status
  - [ ] Log to `order_status_logs`
  - [ ] Emit `booking:status_updated` WebSocket event

---

### 👑 Admin Module
- [ ] `GET /api/admin/vendors` — list all vendors (pending + approved)
- [ ] `PATCH /api/admin/vendors/:id/approve` — approve/reject vendor (`is_approved`)
- [ ] `GET /api/admin/users` — list all users (filter by role)
- [ ] `PATCH /api/admin/users/:id/status` — activate / deactivate user
- [ ] `GET /api/admin/orders` — all material orders (all vendors)
- [ ] `GET /api/admin/bookings` — all vehicle bookings

---

### 🦅 Super Admin Module
- [ ] `GET /api/superadmin/admins` — list all admin users
- [ ] `POST /api/superadmin/admins` — promote a user to admin role
- [ ] `DELETE /api/superadmin/admins/:id` — demote admin → customer
- [ ] `GET /api/superadmin/stats` — platform stats: total users, orders, bookings, revenue

---

### 🔌 WebSocket (Socket.IO)
- [ ] Set up Socket.IO in `server.js`, attach to HTTP server
- [ ] Create `socket.js` config: handle `connection`, `disconnect`
- [ ] Implement room logic:
  - [ ] `join:order_room` → customer joins `order_<id>` room
  - [ ] `join:vendor_room` → vendor joins `vendor_<id>` room
- [ ] Create `orderEvents.js` emitter helper function (used by order/booking controllers)
- [ ] Test: status update triggers correct room event

---

### 🛡️ Middleware & Utilities
- [ ] `error.js` — global error handler (catches all unhandled errors, returns JSON)
- [ ] `upload.js` — Multer config for image uploads (local `/uploads` folder)
- [ ] `pagination.js` — helper to build `LIMIT`/`OFFSET` from `?page` & `?limit`
- [ ] `geoUtils.js` — Haversine formula: distance between two lat/lng points
- [ ] Input validation with `express-validator` on all POST/PATCH routes
- [ ] Request logging with `morgan`

---

---

## 🎨 FRONTEND — React + IRON FOREST Design System

### 🗂️ Project Setup
- [x] Create React app: `npm create vite@latest frontend -- --template react`
- [x] Install dependencies:
  - `react-router-dom axios socket.io-client leaflet react-leaflet`
  - `@phosphor-icons/react` (icon set)
- [x] Add Google Fonts to `index.html`: Bebas Neue, DM Serif Display, Inter, Space Mono
- [x] Create `src/styles/tokens.css` — all CSS custom properties (IRON FOREST palette)
- [x] Create `src/styles/reset.css` — CSS reset / base styles
- [x] Create `src/styles/global.css` — body, typography base, scrollbar styling
- [x] Import token/reset/global CSS in `main.jsx`
- [x] Set up folder structure per design plan

---

### 🎨 Design System / Common Components
- [x] `Button.jsx` — solid copper variant, ghost variant, sizes (sm/md/lg)
- [x] `Input.jsx` — dark themed, sharp border, copper focus, label above
- [x] `Textarea.jsx` — same styling as Input
- [x] `Select.jsx` — custom dark styled dropdown
- [x] `Badge.jsx` — status badges (confirmed/pending/dispatched/cancelled/available)
- [x] `Loader.jsx` — spinning or pulsing copper loader
- [x] `Modal.jsx` — dark overlay, sharp-cornered dialog
- [x] `Navbar.jsx` — role-aware links, logo, sticky on scroll with copper border
- [x] `Footer.jsx` — dark, minimal, site links
- [x] `MapView.jsx` — reusable Leaflet map (CartoDB DarkMatter tiles, custom copper/white markers)
- [x] `Toast.jsx` — slide-in notification (WebSocket events, order confirmations)

---

### 🔐 Auth Context & Routing
- [x] `AuthContext.jsx` — JWT storage, user state, login/logout/register functions
- [x] `SocketContext.jsx` — Socket.IO connection, auto-reconnect, auth token on connect
- [x] `CartContext.jsx` — cart items state, add/remove/update quantity, total calculation
- [x] `ProtectedRoute.jsx` — redirect to `/login` if not authenticated
- [x] `RoleRoute.jsx` — redirect if authenticated user lacks required role
- [x] `axiosConfig.js` — base URL, JWT interceptor (attach token to every request)
- [x] Set up `App.jsx` with all routes (public, customer, vendor, admin, superadmin)

---

### 🌐 Public Pages
- [x] **`HomePage.jsx`**
  - [x] Hero section: giant Bebas Neue headline, subtitle, 2 CTA buttons
  - [x] Grain texture overlay on hero background
  - [x] Animated stat counter row (count up on mount)
  - [x] Category pills strip (horizontal scroll)
  - [x] Vendor map section (Leaflet, copper vendor pins)
  - [x] "How It Works" steps (01 02 03 04 large numbers)
  - [x] Featured materials row (3 spec-sheet cards)
  - [x] Featured vehicles row (3 equipment-panel cards)
- [x] **`MaterialsPage.jsx`**
  - [x] Sticky left filter panel (category, vendor, price range, distance)
  - [x] 3-col card grid with scroll-reveal animation
  - [x] Sort dropdown (price, distance, newest)
  - [x] Result count display
  - [x] Pagination controls
- [x] **`MaterialDetailPage.jsx`**
  - [x] Image gallery (main + thumbnails)
  - [x] Spec sheet info panel (price in Space Mono, unit, stock)
  - [x] Quantity picker
  - [x] Add to Cart button (copper)
  - [x] Vendor location map section (full-width, vendor pin + distance callout)
  - [x] Specs table (grade, weight, standards etc.)
- [x] **`VehiclesPage.jsx`**
  - [x] Same filter + grid layout as materials
  - [x] Filter: vehicle type, availability, vendor, max rate/day
- [x] **`VehicleDetailPage.jsx`**
  - [x] Equipment panel layout
  - [x] "DRIVER INCLUDED" badge
  - [x] Availability calendar (dark themed inline)
  - [x] Booking form: date range, delivery address, purpose
  - [x] Vendor location map
- [x] **`VendorsPage.jsx`** — all vendors plotted on a full-page map + side list
- [x] **`VendorProfilePage.jsx`** — vendor info, ratings, their materials + vehicles tabs
- [x] **`LoginPage.jsx`** — centered dark form, logo top
- [x] **`RegisterPage.jsx`** — with role selector (Customer / Vendor cards to choose from)

---

### 👤 Customer Pages
- [x] **`DashboardPage.jsx`** — summary cards: active orders, bookings, total spent
- [x] **`CartPage.jsx`**
  - [x] Line items with quantity controls
  - [x] Order total in Space Mono
  - [x] "Proceed to Checkout" copper button
- [x] **`CheckoutPage.jsx`**
  - [x] Delivery address input
  - [x] Map pin-drop (click map to set delivery coords)
  - [x] Order summary sidebar
  - [x] Place Order button → POST to API
- [x] **`OrderHistoryPage.jsx`** — paginated list of material orders with status badges
- [x] **`OrderDetailPage.jsx`**
  - [x] Real-time status timeline (Socket.IO listener)
  - [x] Split layout: timeline left, map right
  - [x] Items table (spec-sheet style)
- [x] **`BookingHistoryPage.jsx`** — paginated bookings with status
- [x] **`BookingDetailPage.jsx`** — booking info + real-time status + vendor map

---

### 🏪 Vendor Pages
- [x] **`VendorDashboardPage.jsx`** — bento grid: stats + incoming orders feed (Socket.IO)
- [x] **`VendorMaterialsPage.jsx`** — table of own materials + Add/Edit/Delete
- [x] **`VendorMaterialFormPage.jsx`** — add/edit material form with image upload
- [x] **`VendorVehiclesPage.jsx`** — table of own vehicles + Add/Edit/Delete
- [x] **`VendorVehicleFormPage.jsx`** — add/edit vehicle form with image upload
- [x] **`VendorOrdersPage.jsx`** — incoming orders list, update status buttons
- [x] **`VendorBookingsPage.jsx`** — incoming bookings list, update status buttons
- [x] **`VendorSettingsPage.jsx`** — business profile form + location pin on map (drag to set)

---

### 👑 Admin Pages
- [x] **`AdminDashboardPage.jsx`** — platform overview stats
- [x] **`ManageVendorsPage.jsx`** — table of all vendors, approve/reject buttons
- [x] **`ManageUsersPage.jsx`** — table of all users, activate/deactivate
- [x] **`ManageOrdersPage.jsx`** — all platform orders
- [x] **`ManageBookingsPage.jsx`** — all platform bookings

---

### 🦅 Super Admin Pages
- [ ] **`SuperAdminDashboardPage.jsx`** — platform-wide analytics bento grid
- [ ] **`ManageAdminsPage.jsx`** — list admins, promote/demote users
- [ ] **`PlatformStatsPage.jsx`** — revenue charts, user growth, top vendors

---

### ⚡ Real-time (Socket.IO — Frontend)
- [ ] `useSocket.js` hook — subscribe to events, clean up on unmount
- [ ] On `OrderDetailPage`: join `order_<id>` room on mount, animate timeline on `order:status_updated`
- [ ] On `BookingDetailPage`: join `booking_<id>` room, update status on event
- [ ] On `VendorDashboardPage`: join `vendor_<id>` room, show toast on `vendor:new_order`
- [ ] `Toast.jsx` slides in from right on new events (copper left border)

---

### 🗺️ Map Integration (Leaflet)
- [ ] Install: `leaflet` + `react-leaflet`
- [ ] Fix Leaflet default marker icon (known React issue — override in `useEffect`)
- [ ] `MapView.jsx` — accepts `vendorPin`, `deliveryPin`, `onMapClick` props
- [ ] CartoDB DarkMatter tiles URL configured
- [ ] Custom copper SVG marker for vendor location
- [ ] White circle with copper ring for delivery location
- [ ] Dashed copper polyline between vendor and delivery (on order detail)
- [ ] Map click → capture lat/lng → fill delivery fields (on CheckoutPage)

---

### ✨ Animations & Polish
- [ ] Scroll-reveal on cards: `IntersectionObserver` → `translateY + opacity` entrance
- [ ] Staggered card delay (index × 60ms)
- [ ] Hero text reveal: `clipPath` sweep animation on mount
- [ ] Stat counter: count up from 0 on homepage mount
- [ ] Availability dot pulse: `box-shadow` keyframe animation (green glow)
- [ ] Button hover: `translateX(3px)` on arrow icon
- [ ] Card hover: `translateY(-4px)` + `box-shadow` + left border thickens
- [ ] Page transitions: simple fade between routes

---

### 📱 Responsive
- [ ] Navbar → hamburger on mobile, full-screen overlay menu
- [ ] Filter panel → bottom-sheet drawer on mobile
- [ ] Card grids → 3-col → 2-col → 1-col breakpoints
- [ ] Map → full-width on mobile, stacked below content
- [ ] Checkout map → collapsible section on mobile

---

## 🔗 Integration Checklist

- [ ] End-to-end: **Customer flow** — Register → Browse → Add to Cart → Checkout → View Order + live status
- [ ] End-to-end: **Vehicle hire flow** — Browse → Detail + Map → Book → Track status live
- [ ] End-to-end: **Vendor flow** — Register → Set location → Add material → Receive order → Update status
- [ ] End-to-end: **Admin flow** — Login → Approve vendor → Monitor all orders
- [ ] CORS configured correctly between frontend port and backend port
- [ ] Environment variables: `VITE_API_URL`, `VITE_SOCKET_URL` in frontend `.env`
- [ ] JWT expiry handling: axios interceptor redirects to login on `401`

---

> [!TIP]
> **Suggested build order (backend)**: DB migrations → Auth → Vendor → Materials → Vehicles → Orders → Bookings → Socket events → Admin → SuperAdmin
>
> **Suggested build order (frontend)**: Tokens + Reset CSS → Common components → Auth pages + context → Public browse pages → Customer order flow → Vendor dashboard → Admin panels → Socket wiring → Animations

> [!NOTE]
> Phase 2 tasks (Payment, Chat/Negotiation, Reviews, Push Notifications) are intentionally excluded from this checklist. They will be tracked in a separate `task_phase2.md`.
