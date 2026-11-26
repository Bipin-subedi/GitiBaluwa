const db = require('../config/db');

// GET /api/materials
const getAllMaterials = async (req, res, next) => {
  try {
    const { category_id, vendor_id, min_price, max_price, search, sort } = req.query;

    let sql = `
      SELECT m.*, v.business_name as vendor_name, v.lat as vendor_lat, v.lng as vendor_lng, v.rating_avg as vendor_rating, c.name as category_name
      FROM materials m
      JOIN vendor_profiles v ON m.vendor_id = v.id
      LEFT JOIN categories c ON m.category_id = c.id
      WHERE m.is_available = 1
    `;
    const params = [];

    if (category_id) {
      params.push(category_id);
      sql += ` AND m.category_id = $${params.length}`;
    }

    if (vendor_id) {
      params.push(vendor_id);
      sql += ` AND m.vendor_id = $${params.length}`;
    }

    if (min_price) {
      params.push(parseFloat(min_price));
      sql += ` AND m.price_per_unit >= $${params.length}`;
    }

    if (max_price) {
      params.push(parseFloat(max_price));
      sql += ` AND m.price_per_unit <= $${params.length}`;
    }

    if (search) {
      params.push(`%${search.trim()}%`);
      sql += ` AND (m.name LIKE $${params.length} OR m.description LIKE $${params.length} OR v.business_name LIKE $${params.length})`;
    }

    if (sort === 'price_asc') {
      sql += ' ORDER BY m.price_per_unit ASC';
    } else if (sort === 'price_desc') {
      sql += ' ORDER BY m.price_per_unit DESC';
    } else {
      sql += ' ORDER BY m.created_at DESC';
    }

    const result = await db.query(sql, params);

    res.json({
      success: true,
      count: result.rowCount,
      materials: result.rows
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/materials/:id
const getMaterialById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const sql = `
      SELECT m.*, v.business_name as vendor_name, v.business_address as vendor_address, 
             v.lat as vendor_lat, v.lng as vendor_lng, v.phone as vendor_phone, 
             v.rating_avg as vendor_rating, v.rating_count, v.weighbridge, c.name as category_name
      FROM materials m
      JOIN vendor_profiles v ON m.vendor_id = v.id
      LEFT JOIN categories c ON m.category_id = c.id
      WHERE m.id = $1
    `;
    const result = await db.query(sql, [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Material not found.' });
    }

    res.json({
      success: true,
      material: result.rows[0]
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/materials/categories
const getCategories = async (req, res, next) => {
  try {
    const result = await db.query(
      "SELECT id, name, type FROM categories WHERE type = 'material' ORDER BY id ASC"
    );
    res.json({
      success: true,
      categories: result.rows
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/materials/my
const getMyMaterials = async (req, res, next) => {
  try {
    const vendorProfile = req.user.vendorProfile;
    if (!vendorProfile) {
      return res.json({ success: true, materials: [] });
    }
    const result = await db.query(
      `SELECT m.*, c.name as category_name, v.business_name as vendor_name
       FROM materials m
       JOIN vendor_profiles v ON m.vendor_id = v.id
       LEFT JOIN categories c ON m.category_id = c.id
       WHERE m.vendor_id = $1
       ORDER BY m.created_at DESC`,
      [vendorProfile.id]
    );
    res.json({
      success: true,
      materials: result.rows
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/materials
const createMaterial = async (req, res, next) => {
  try {
    const vendorProfile = req.user.vendorProfile;
    if (!vendorProfile) {
      return res.status(403).json({ message: 'Only registered vendors can list materials.' });
    }

    const { name, category_id, unit, price_per_unit, stock_quantity = 100, description, tag } = req.body;

    if (!name || !price_per_unit) {
      return res.status(400).json({ message: 'Material name and price per unit are required.' });
    }

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
    const parsedCatId = category_id ? parseInt(category_id, 10) : null;
    const parsedStock = stock_quantity !== undefined && stock_quantity !== '' ? parseInt(stock_quantity, 10) : 100;

    const result = await db.query(
      `INSERT INTO materials (vendor_id, category_id, name, description, unit, price_per_unit, stock_quantity, image_url, tag, is_available)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 1)`,
      [
        vendorProfile.id,
        Number.isNaN(parsedCatId) ? null : parsedCatId,
        name.trim(),
        description ? description.trim() : '',
        unit ? unit.trim() : 'bag',
        parseFloat(price_per_unit),
        Number.isNaN(parsedStock) ? 100 : parsedStock,
        imageUrl,
        tag ? tag.trim() : null
      ]
    );

    const newId = result.lastInsertRowid || result.rows[0]?.id;
    const created = await db.query(
      `SELECT m.*, c.name as category_name, v.business_name as vendor_name
       FROM materials m
       JOIN vendor_profiles v ON m.vendor_id = v.id
       LEFT JOIN categories c ON m.category_id = c.id
       WHERE m.id = $1`,
      [newId]
    );

    res.status(201).json({
      success: true,
      message: 'Material listed successfully.',
      materialId: newId,
      material: created.rows[0] || null
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/materials/:id
const updateMaterial = async (req, res, next) => {
  try {
    const { id } = req.params;
    const vendorProfile = req.user.vendorProfile;

    // Check ownership
    const mCheck = await db.query('SELECT * FROM materials WHERE id = $1', [id]);
    if (mCheck.rowCount === 0) {
      return res.status(404).json({ message: 'Material not found.' });
    }

    if (req.user.role !== 'admin' && req.user.role !== 'superadmin' && mCheck.rows[0].vendor_id !== vendorProfile?.id) {
      return res.status(403).json({ message: 'You can only edit your own material listings.' });
    }

    const { name, category_id, unit, price_per_unit, stock_quantity, description, tag, is_available } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
    const parsedCatId = category_id !== undefined && category_id !== '' ? parseInt(category_id, 10) : null;
    const parsedPrice = price_per_unit !== undefined && price_per_unit !== '' ? parseFloat(price_per_unit) : null;
    const parsedStock = stock_quantity !== undefined && stock_quantity !== '' ? parseInt(stock_quantity, 10) : null;
    const parsedAvail = is_available !== undefined && is_available !== '' ? parseInt(is_available, 10) : null;

    await db.query(
      `UPDATE materials 
       SET name = COALESCE($1, name),
           category_id = COALESCE($2, category_id),
           unit = COALESCE($3, unit),
           price_per_unit = COALESCE($4, price_per_unit),
           stock_quantity = COALESCE($5, stock_quantity),
           description = COALESCE($6, description),
           tag = COALESCE($7, tag),
           is_available = COALESCE($8, is_available),
           image_url = COALESCE($9, image_url),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $10`,
      [
        name !== undefined ? name.trim() : null,
        parsedCatId !== null && !Number.isNaN(parsedCatId) ? parsedCatId : null,
        unit !== undefined ? unit.trim() : null,
        parsedPrice !== null && !Number.isNaN(parsedPrice) ? parsedPrice : null,
        parsedStock !== null && !Number.isNaN(parsedStock) ? parsedStock : null,
        description !== undefined ? description.trim() : null,
        tag !== undefined ? tag.trim() : null,
        parsedAvail !== null && !Number.isNaN(parsedAvail) ? parsedAvail : null,
        imageUrl,
        id
      ]
    );

    const updated = await db.query(
      `SELECT m.*, c.name as category_name, v.business_name as vendor_name
       FROM materials m
       JOIN vendor_profiles v ON m.vendor_id = v.id
       LEFT JOIN categories c ON m.category_id = c.id
       WHERE m.id = $1`,
      [id]
    );

    res.json({
      success: true,
      message: 'Material listing updated.',
      material: updated.rows[0] || null
    });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/materials/:id
const deleteMaterial = async (req, res, next) => {
  try {
    const { id } = req.params;
    const vendorProfile = req.user.vendorProfile;

    const mCheck = await db.query('SELECT * FROM materials WHERE id = $1', [id]);
    if (mCheck.rowCount === 0) {
      return res.status(404).json({ message: 'Material not found.' });
    }

    if (req.user.role !== 'admin' && req.user.role !== 'superadmin' && mCheck.rows[0].vendor_id !== vendorProfile?.id) {
      return res.status(403).json({ message: 'You can only delete your own material listings.' });
    }

    await db.query('DELETE FROM materials WHERE id = $1', [id]);
    res.json({ success: true, message: 'Material listing deleted.' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getCategories,
  getMyMaterials,
  getAllMaterials,
  getMaterialById,
  createMaterial,
  updateMaterial,
  deleteMaterial
};
