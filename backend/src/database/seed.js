const bcrypt = require('bcryptjs');
const db = require('../config/db');

async function ensureDemoUser({ name, email, passwordHash, phone, role }) {
  const existing = await db.query('SELECT id, role, is_active FROM users WHERE email = $1', [email]);
  if (existing.rowCount > 0) {
    const user = existing.rows[0];
    // Ensure demo account password & active status work out of the box
    await db.query(
      'UPDATE users SET password_hash = $1, is_active = 1 WHERE id = $2',
      [passwordHash, user.id]
    );
    return user.id;
  }

  const res = await db.query(
    'INSERT INTO users (name, email, password_hash, phone, role, is_active) VALUES ($1, $2, $3, $4, $5, 1)',
    [name, email, passwordHash, phone, role]
  );
  return res.lastInsertRowid;
}

async function ensureVendorProfile(userId, businessName, address, phone) {
  const existing = await db.query('SELECT id FROM vendor_profiles WHERE user_id = $1', [userId]);
  if (existing.rowCount > 0) {
    return existing.rows[0].id;
  }

  // Support both `business_address` (existing DB) and `location` (simplified schema)
  const cols = (await db.query('PRAGMA table_info(vendor_profiles)')).rows.map(c => c.name);
  const addressCol = cols.includes('business_address') ? 'business_address' : 'location';

  const res = await db.query(
    `INSERT INTO vendor_profiles (user_id, business_name, ${addressCol}, phone, is_approved) VALUES ($1, $2, $3, $4, 1)`,
    [userId, businessName, address, phone]
  );
  return res.lastInsertRowid;
}

async function seed() {
  try {
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash('password123', salt);

    // Always ensure the 3 demo accounts exist and have password123
    await ensureDemoUser({
      name: 'Admin Manager',
      email: 'admin@gitibaluwa.com',
      passwordHash: hash,
      phone: '9800000001',
      role: 'admin'
    });

    const vendorUserId = await ensureDemoUser({
      name: 'Ramesh Adhikari',
      email: 'vendor@gitibaluwa.com',
      passwordHash: hash,
      phone: '9841000002',
      role: 'vendor'
    });

    const customerUserId = await ensureDemoUser({
      name: 'Bipin Subedi',
      email: 'customer@gitibaluwa.com',
      passwordHash: hash,
      phone: '9841234567',
      role: 'customer'
    });

    const vendorProfileId = await ensureVendorProfile(
      vendorUserId,
      'Pokhara Stone & Aggregate Quarry',
      'Hemja Quarry Gate, Pokhara-25',
      '061-540112'
    );

    // Seed categories if empty
    const catCount = await db.query('SELECT COUNT(*) as count FROM categories');
    if (catCount.rows[0].count === 0) {
      const defaultCategories = [
        ['Sand', 'material'],
        ['Aggregate', 'material'],
        ['Cement', 'material'],
        ['Steel', 'material'],
        ['Bricks', 'material'],
        ['Timber', 'material'],
      ];
      for (const [cName, cType] of defaultCategories) {
        await db.query('INSERT INTO categories (name, type) VALUES ($1, $2)', [cName, cType]);
      }
    }

    // Seed sample materials only if materials table is empty
    const matCount = await db.query('SELECT COUNT(*) as count FROM materials');
    if (matCount.rows[0].count === 0) {
      const matCols = (await db.query('PRAGMA table_info(materials)')).rows.map(c => c.name);
      const hasCategoryCol = matCols.includes('category');

      const sampleMaterials = [
        ['Washed River Sand (Baluwa)', 'Sand', 1, 3200, 'tipper trip (120 cu ft)', 80, 'Hemja Staging, Pokhara'],
        ['20mm Crushed Blue Stone (Giti)', 'Aggregate', 2, 3600, 'tipper trip', 65, 'Hemja Quarry Depot, Pokhara'],
        ['10mm Down Aggregate (Chips)', 'Aggregate', 2, 3400, 'tipper trip', 45, 'Gagangaunda Quarry Depot, Pokhara'],
        ['Ordinary Portland Cement (OPC 53)', 'Cement', 3, 880, 'bag (50kg)', 1200, 'Prithvi Chowk Hub, Pokhara'],
        ['Pozzolana Portland Cement (PPC 43)', 'Cement', 3, 760, 'bag (50kg)', 800, 'Amarsingh Hub, Pokhara'],
        ['Fe 500D TMT Steel Rebar (12mm)', 'Steel', 4, 110, 'kg', 5000, 'Pokhara Industrial Estate']
      ];

      for (const m of sampleMaterials) {
        if (hasCategoryCol) {
          await db.query(
            'INSERT INTO materials (vendor_id, name, category, price_per_unit, unit, stock_quantity, location) VALUES ($1, $2, $3, $4, $5, $6, $7)',
            [vendorProfileId, m[0], m[1], m[3], m[4], m[5], m[6]]
          );
        } else {
          await db.query(
            'INSERT INTO materials (vendor_id, name, category_id, price_per_unit, unit, stock_quantity) VALUES ($1, $2, $3, $4, $5, $6)',
            [vendorProfileId, m[0], m[2], m[3], m[4], m[5]]
          );
        }
      }
    }

    // Seed 1 sample order if orders table is empty
    const ordCount = await db.query('SELECT COUNT(*) as count FROM orders');
    if (ordCount.rows[0].count === 0) {
      await db.query(
        `INSERT INTO orders (customer_id, vendor_id, delivery_address, contact_person, contact_phone, total_amount, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [customerUserId, vendorProfileId, 'Site 44, Lakeside Road, Pokhara', 'Bipin Subedi', '9841234567', 42800, 'confirmed']
      );
      const sampleOrder = (await db.query('SELECT id FROM orders LIMIT 1')).rows[0];
      if (sampleOrder) {
        await db.query(
          `INSERT INTO order_items (order_id, material_name, quantity, price_per_unit, subtotal)
           VALUES ($1, $2, $3, $4, $5)`,
          [sampleOrder.id, '20mm Crushed Blue Stone (Giti)', 2, 3600, 7200]
        );
      }
    }

    console.log('✅ Demo accounts ready:');
    console.log('   - Admin:    admin@gitibaluwa.com    / password123');
    console.log('   - Vendor:   vendor@gitibaluwa.com   / password123');
    console.log('   - Customer: customer@gitibaluwa.com / password123');
  } catch (err) {
    console.error('Seed error:', err);
  }
}

module.exports = { seed };

if (require.main === module) {
  const { initSchema } = require('./schema');
  initSchema();
  seed().then(() => process.exit(0));
}
