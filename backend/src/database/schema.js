const { db } = require('../config/db');

const initSchema = () => {
  const ddl = `
    -- 1. Users Table (Customer, Vendor, Admin, Superadmin)
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      phone TEXT,
      role TEXT CHECK(role IN ('customer', 'vendor', 'admin', 'superadmin')) NOT NULL DEFAULT 'customer',
      is_active INTEGER NOT NULL DEFAULT 1,
      is_verified INTEGER NOT NULL DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- 2. Vendor Profiles
    CREATE TABLE IF NOT EXISTS vendor_profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE NOT NULL,
      business_name TEXT NOT NULL,
      business_address TEXT NOT NULL DEFAULT 'Pokhara Valley',
      lat REAL DEFAULT 28.2096,
      lng REAL DEFAULT 83.9856,
      description TEXT,
      logo_url TEXT,
      is_approved INTEGER NOT NULL DEFAULT 1,
      rating_avg REAL DEFAULT 4.8,
      rating_count INTEGER DEFAULT 0,
      phone TEXT,
      hours TEXT,
      weighbridge TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- 3. Categories
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT CHECK(type IN ('material', 'vehicle')) NOT NULL DEFAULT 'material',
      icon_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- 4. Construction Materials
    CREATE TABLE IF NOT EXISTS materials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      vendor_id INTEGER NOT NULL,
      category_id INTEGER,
      name TEXT NOT NULL,
      description TEXT,
      unit TEXT NOT NULL DEFAULT 'trip',
      price_per_unit REAL NOT NULL,
      stock_quantity INTEGER NOT NULL DEFAULT 50,
      image_url TEXT,
      tag TEXT,
      is_available INTEGER NOT NULL DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (vendor_id) REFERENCES vendor_profiles(id) ON DELETE CASCADE,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
    );

    -- 5. Heavy Machinery & Vehicles
    CREATE TABLE IF NOT EXISTS vehicles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      vendor_id INTEGER NOT NULL,
      category_id INTEGER,
      name TEXT NOT NULL,
      description TEXT,
      type TEXT NOT NULL,
      rate_per_day REAL NOT NULL,
      capacity TEXT,
      driver_included INTEGER NOT NULL DEFAULT 1,
      availability_status TEXT NOT NULL DEFAULT 'available',
      image_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (vendor_id) REFERENCES vendor_profiles(id) ON DELETE CASCADE
    );

    -- 6. Customer Material Orders
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      vendor_id INTEGER NOT NULL,
      delivery_address TEXT NOT NULL,
      contact_person TEXT,
      contact_phone TEXT,
      site_notes TEXT,
      payment_method TEXT DEFAULT 'cash_on_delivery',
      total_amount REAL NOT NULL,
      status TEXT CHECK(status IN ('pending', 'confirmed', 'dispatched', 'delivered', 'cancelled')) NOT NULL DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (vendor_id) REFERENCES vendor_profiles(id) ON DELETE CASCADE
    );

    -- 7. Order Items Detail
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      material_id INTEGER,
      material_name TEXT NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      price_per_unit REAL NOT NULL,
      subtotal REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );

    -- 8. Vehicle Bookings
    CREATE TABLE IF NOT EXISTS vehicle_bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_code TEXT,
      customer_id INTEGER NOT NULL,
      vendor_id INTEGER NOT NULL,
      vehicle_id INTEGER NOT NULL,
      purpose TEXT,
      delivery_address TEXT NOT NULL,
      delivery_lat REAL,
      delivery_lng REAL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      total_days INTEGER NOT NULL DEFAULT 1,
      rate_per_day REAL NOT NULL,
      total_amount REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (vendor_id) REFERENCES vendor_profiles(id) ON DELETE CASCADE,
      FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
    );
  `;

  try {
    db.exec(ddl);

    // Ensure optional columns exist on older/existing databases
    const orderCols = db.prepare('PRAGMA table_info(orders)').all().map(c => c.name);
    if (!orderCols.includes('site_notes')) {
      db.exec('ALTER TABLE orders ADD COLUMN site_notes TEXT;');
    }
    if (!orderCols.includes('payment_method')) {
      db.exec("ALTER TABLE orders ADD COLUMN payment_method TEXT DEFAULT 'cash_on_delivery';");
    }

    console.log('✅ Database schema initialized');
  } catch (err) {
    console.error('Schema initialization error:', err);
    throw err;
  }
};

module.exports = { initSchema };
