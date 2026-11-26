const db = require('../config/db');

// GET /api/admin/vendors
const getAllAdminVendors = async (req, res, next) => {
  try {
    const sql = `
      SELECT v.*, u.name as owner_name, u.email as owner_email, u.phone as owner_phone, u.is_active as user_active
      FROM vendor_profiles v
      JOIN users u ON v.user_id = u.id
      ORDER BY v.created_at DESC
    `;
    const result = await db.query(sql);
    res.json({ success: true, count: result.rowCount, vendors: result.rows });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/admin/vendors/:id/approve
const approveVendor = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { is_approved } = req.body;
    const approvalVal = is_approved ? 1 : 0;
    await db.query('UPDATE vendor_profiles SET is_approved = $1 WHERE id = $2', [approvalVal, id]);
    res.json({ success: true, message: `Vendor ${approvalVal ? 'approved' : 'rejected'}.` });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/users
const getAllUsers = async (req, res, next) => {
  try {
    const sql = 'SELECT id, name, email, phone, role, is_active, created_at FROM users ORDER BY created_at DESC';
    const result = await db.query(sql);
    res.json({ success: true, count: result.rowCount, users: result.rows });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/admin/users/:id/status
const updateUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;
    await db.query('UPDATE users SET is_active = $1 WHERE id = $2', [is_active ? 1 : 0, id]);
    res.json({ success: true, message: 'User status updated' });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/orders
const getAllPlatformOrders = async (req, res, next) => {
  try {
    const sql = `
      SELECT o.*, u.name as customer_name, vp.business_name as vendor_name
      FROM orders o
      JOIN users u ON o.customer_id = u.id
      LEFT JOIN vendor_profiles vp ON o.vendor_id = vp.id
      ORDER BY o.created_at DESC
    `;
    const result = await db.query(sql);
    res.json({ success: true, count: result.rowCount, orders: result.rows });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/bookings
const getAllPlatformBookings = async (req, res, next) => {
  try {
    const sql = `
      SELECT b.*, v.name as vehicle_name, v.type as vehicle_type, u.name as customer_name, vp.business_name as vendor_name
      FROM vehicle_bookings b
      JOIN vehicles v ON b.vehicle_id = v.id
      JOIN users u ON b.customer_id = u.id
      LEFT JOIN vendor_profiles vp ON b.vendor_id = vp.id
      ORDER BY b.created_at DESC
    `;
    const result = await db.query(sql);
    res.json({ success: true, count: result.rowCount, bookings: result.rows });
  } catch (err) {
    next(err);
  }
};

// POST /api/admin/superadmin/admins
const promoteToAdmin = async (req, res, next) => {
  try {
    const { userId, email } = req.body;
    if (!userId && !email) {
      return res.status(400).json({ success: false, message: 'Provide userId or email to promote.' });
    }

    const findSql = userId
      ? 'SELECT id, name, email, role FROM users WHERE id = $1'
      : 'SELECT id, name, email, role FROM users WHERE email = $1';
    const findRes = await db.query(findSql, [userId || email]);
    const user = findRes.rows[0];

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    await db.query("UPDATE users SET role = 'admin' WHERE id = $1", [user.id]);
    res.json({ success: true, message: `${user.email} promoted to admin.` });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/stats
const getPlatformStats = async (req, res, next) => {
  try {
    const usersCount = (await db.query('SELECT COUNT(*) as cnt FROM users')).rows[0]?.cnt || 0;
    const customersCount = (await db.query("SELECT COUNT(*) as cnt FROM users WHERE role = 'customer'")).rows[0]?.cnt || 0;
    const vendorsCount = (await db.query('SELECT COUNT(*) as cnt FROM vendor_profiles WHERE is_approved = 1')).rows[0]?.cnt || 0;
    const pendingVendors = (await db.query('SELECT COUNT(*) as cnt FROM vendor_profiles WHERE is_approved = 0')).rows[0]?.cnt || 0;
    const ordersCount = (await db.query('SELECT COUNT(*) as cnt FROM orders')).rows[0]?.cnt || 0;
    const bookingsCount = (await db.query('SELECT COUNT(*) as cnt FROM vehicle_bookings')).rows[0]?.cnt || 0;
    const materialsCount = (await db.query('SELECT COUNT(*) as cnt FROM materials')).rows[0]?.cnt || 0;
    const vehiclesCount = (await db.query('SELECT COUNT(*) as cnt FROM vehicles')).rows[0]?.cnt || 0;

    const revenueRes = await db.query("SELECT COALESCE(SUM(total_amount), 0) as total FROM orders WHERE status != 'cancelled'");
    const totalRevenue = revenueRes.rows[0]?.total || 0;

    const bookingRevRes = await db.query("SELECT COALESCE(SUM(total_amount), 0) as total FROM vehicle_bookings WHERE status != 'cancelled'");
    const bookingRevenue = bookingRevRes.rows[0]?.total || 0;

    const statusRows = (await db.query('SELECT status, COUNT(*) as cnt FROM orders GROUP BY status')).rows;
    const ordersByStatus = {};
    for (const row of statusRows) {
      ordersByStatus[row.status] = Number(row.cnt);
    }

    res.json({
      success: true,
      stats: {
        totalUsers: Number(usersCount),
        totalCustomers: Number(customersCount),
        approvedVendors: Number(vendorsCount),
        pendingVendors: Number(pendingVendors),
        totalOrders: Number(ordersCount),
        totalBookings: Number(bookingsCount),
        totalMaterials: Number(materialsCount),
        totalVehicles: Number(vehiclesCount),
        totalRevenue: Number(totalRevenue),
        bookingRevenue: Number(bookingRevenue),
        ordersByStatus,
      }
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllAdminVendors,
  approveVendor,
  getAllUsers,
  updateUserStatus,
  getAllPlatformOrders,
  getAllPlatformBookings,
  getPlatformStats,
  promoteToAdmin
};
