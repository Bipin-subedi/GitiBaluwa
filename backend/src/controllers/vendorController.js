const db = require('../config/db');
const { calculateDistance } = require('../utils/geoUtils');

// GET /api/vendors
const getAllVendors = async (req, res, next) => {
  try {
    const { name, user_lat, user_lng } = req.query;

    let sql = 'SELECT * FROM vendor_profiles WHERE is_approved = 1';
    const params = [];

    if (name) {
      params.push(`%${name.trim()}%`);
      sql += ` AND business_name LIKE $${params.length}`;
    }

    sql += ' ORDER BY rating_avg DESC';

    const result = await db.query(sql, params);
    let vendors = result.rows;

    if (user_lat && user_lng) {
      const uLat = parseFloat(user_lat);
      const uLng = parseFloat(user_lng);
      vendors = vendors.map(v => {
        const dist = calculateDistance(uLat, uLng, v.lat, v.lng);
        return { ...v, distance_km: dist };
      }).sort((a, b) => (a.distance_km || 999) - (b.distance_km || 999));
    }

    res.json({
      success: true,
      count: vendors.length,
      vendors
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/vendors/:id
const getVendorById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const vRes = await db.query('SELECT * FROM vendor_profiles WHERE id = $1', [id]);

    if (vRes.rowCount === 0) {
      return res.status(404).json({ message: 'Vendor not found.' });
    }

    const vendor = vRes.rows[0];

    // Fetch listings
    const matRes = await db.query('SELECT * FROM materials WHERE vendor_id = $1 AND is_available = 1', [id]);
    const vehRes = await db.query('SELECT * FROM vehicles WHERE vendor_id = $1', [id]);

    vendor.materials = matRes.rows;
    vendor.vehicles = vehRes.rows;

    res.json({
      success: true,
      vendor
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/vendors/profile
const updateVendorProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { business_name, business_address, lat, lng, description, phone, weighbridge } = req.body;

    const existing = await db.query('SELECT id FROM vendor_profiles WHERE user_id = $1', [userId]);

    if (existing.rowCount === 0) {
      const insert = await db.query(
        `INSERT INTO vendor_profiles (user_id, business_name, business_address, lat, lng, description, phone, weighbridge)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [userId, business_name, business_address, lat || 27.700, lng || 85.300, description, phone, weighbridge]
      );
      return res.json({ success: true, message: 'Profile created', profileId: insert.lastInsertRowid });
    }

    await db.query(
      `UPDATE vendor_profiles 
       SET business_name = COALESCE($1, business_name),
           business_address = COALESCE($2, business_address),
           lat = COALESCE($3, lat),
           lng = COALESCE($4, lng),
           description = COALESCE($5, description),
           phone = COALESCE($6, phone),
           weighbridge = COALESCE($7, weighbridge),
           updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $8`,
      [business_name, business_address, lat, lng, description, phone, weighbridge, userId]
    );

    const updated = await db.query('SELECT * FROM vendor_profiles WHERE user_id = $1', [userId]);

    res.json({
      success: true,
      message: 'Vendor profile updated successfully.',
      vendor: updated.rows[0]
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/vendors/:id/materials
const getVendorMaterials = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM materials WHERE vendor_id = $1 ORDER BY created_at DESC', [id]);
    res.json({ success: true, count: result.rowCount, materials: result.rows });
  } catch (err) {
    next(err);
  }
};

// GET /api/vendors/:id/vehicles
const getVendorVehicles = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM vehicles WHERE vendor_id = $1 ORDER BY created_at DESC', [id]);
    res.json({ success: true, count: result.rowCount, vehicles: result.rows });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllVendors,
  getVendorById,
  updateVendorProfile,
  getVendorMaterials,
  getVendorVehicles
};
