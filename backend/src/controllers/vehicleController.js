const db = require('../config/db');

// GET /api/vehicles
const getAllVehicles = async (req, res, next) => {
  try {
    const { type, vendor_id, availability_status, max_rate } = req.query;

    let sql = `
      SELECT veh.*, v.business_name as vendor_name, v.lat as vendor_lat, v.lng as vendor_lng, v.phone as vendor_phone, c.name as category_name
      FROM vehicles veh
      JOIN vendor_profiles v ON veh.vendor_id = v.id
      LEFT JOIN categories c ON veh.category_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (type && type !== 'All') {
      params.push(`%${type.trim()}%`);
      sql += ` AND veh.type LIKE $${params.length}`;
    }

    if (vendor_id) {
      params.push(vendor_id);
      sql += ` AND veh.vendor_id = $${params.length}`;
    }

    if (availability_status) {
      params.push(availability_status);
      sql += ` AND veh.availability_status = $${params.length}`;
    }

    if (max_rate) {
      params.push(parseFloat(max_rate));
      sql += ` AND veh.rate_per_day <= $${params.length}`;
    }

    sql += ' ORDER BY veh.created_at DESC';

    const result = await db.query(sql, params);

    res.json({
      success: true,
      count: result.rowCount,
      vehicles: result.rows
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/vehicles/:id
const getVehicleById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const sql = `
      SELECT veh.*, v.business_name as vendor_name, v.business_address as vendor_address, 
             v.lat as vendor_lat, v.lng as vendor_lng, v.phone as vendor_phone, 
             v.rating_avg as vendor_rating, c.name as category_name
      FROM vehicles veh
      JOIN vendor_profiles v ON veh.vendor_id = v.id
      LEFT JOIN categories c ON veh.category_id = c.id
      WHERE veh.id = $1
    `;
    const result = await db.query(sql, [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Vehicle not found.' });
    }

    res.json({
      success: true,
      vehicle: result.rows[0]
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/vehicles
const createVehicle = async (req, res, next) => {
  try {
    const vendorProfile = req.user.vendorProfile;
    if (!vendorProfile) {
      return res.status(403).json({ message: 'Only registered vendors can list machinery.' });
    }

    const { name, category_id, type, rate_per_day, capacity, description, driver_included = 1 } = req.body;

    if (!name || !rate_per_day || !type) {
      return res.status(400).json({ message: 'Vehicle name, type, and daily rate are required.' });
    }

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const result = await db.query(
      `INSERT INTO vehicles (vendor_id, category_id, name, description, type, rate_per_day, capacity, driver_included, availability_status, image_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'available', $9)`,
      [
        vendorProfile.id,
        category_id || null,
        name.trim(),
        description || '',
        type.trim(),
        parseFloat(rate_per_day),
        capacity || null,
        driver_included ? 1 : 0,
        imageUrl
      ]
    );

    const newId = result.lastInsertRowid || result.rows[0]?.id;

    res.status(201).json({
      success: true,
      message: 'Vehicle listing added.',
      vehicleId: newId
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/vehicles/:id
const updateVehicle = async (req, res, next) => {
  try {
    const { id } = req.params;
    const vendorProfile = req.user.vendorProfile;

    const vCheck = await db.query('SELECT * FROM vehicles WHERE id = $1', [id]);
    if (vCheck.rowCount === 0) {
      return res.status(404).json({ message: 'Vehicle not found.' });
    }

    if (req.user.role !== 'admin' && req.user.role !== 'superadmin' && vCheck.rows[0].vendor_id !== vendorProfile?.id) {
      return res.status(403).json({ message: 'You can only edit your own vehicles.' });
    }

    const { name, category_id, type, rate_per_day, capacity, description, driver_included, availability_status } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : undefined;

    await db.query(
      `UPDATE vehicles 
       SET name = COALESCE($1, name),
           category_id = COALESCE($2, category_id),
           type = COALESCE($3, type),
           rate_per_day = COALESCE($4, rate_per_day),
           capacity = COALESCE($5, capacity),
           description = COALESCE($6, description),
           driver_included = COALESCE($7, driver_included),
           availability_status = COALESCE($8, availability_status),
           image_url = COALESCE($9, image_url),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $10`,
      [
        name,
        category_id,
        type,
        rate_per_day ? parseFloat(rate_per_day) : null,
        capacity,
        description,
        driver_included !== undefined ? (driver_included ? 1 : 0) : null,
        availability_status,
        imageUrl,
        id
      ]
    );

    res.json({ success: true, message: 'Vehicle listing updated.' });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/vehicles/:id
const deleteVehicle = async (req, res, next) => {
  try {
    const { id } = req.params;
    const vendorProfile = req.user.vendorProfile;

    const vCheck = await db.query('SELECT * FROM vehicles WHERE id = $1', [id]);
    if (vCheck.rowCount === 0) {
      return res.status(404).json({ message: 'Vehicle not found.' });
    }

    if (req.user.role !== 'admin' && req.user.role !== 'superadmin' && vCheck.rows[0].vendor_id !== vendorProfile?.id) {
      return res.status(403).json({ message: 'You can only delete your own vehicles.' });
    }

    await db.query('DELETE FROM vehicles WHERE id = $1', [id]);
    res.json({ success: true, message: 'Vehicle listing deleted.' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle
};
