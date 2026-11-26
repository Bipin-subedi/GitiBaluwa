const db = require('../config/db');

// POST /api/orders/materials
const createMaterialOrder = async (req, res, next) => {
  try {
    const customerId = req.user.id;
    const {
      items = [],
      delivery_address,
      contact_person,
      contact_phone,
      site_notes,
      payment_method = 'cash_on_delivery'
    } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart cannot be empty.' });
    }

    if (!delivery_address || !delivery_address.trim()) {
      return res.status(400).json({ success: false, message: 'Site delivery address is required.' });
    }

    // Fallback vendor if an item has no material_id
    const defaultVendorRes = await db.query('SELECT id FROM vendor_profiles WHERE is_approved = 1 ORDER BY id ASC LIMIT 1');
    const fallbackVendorId = defaultVendorRes.rows[0]?.id || 1;

    // Group items by their real material vendor_id
    const itemsByVendor = new Map();

    for (const it of items) {
      const qty = Math.max(1, parseInt(it.quantity || it.qty || 1, 10) || 1);
      let materialId = it.material_id || (typeof it.id === 'number' ? it.id : null);
      let vendorId = it.vendor_id || fallbackVendorId;
      let price = Number(it.price_per_unit || it.price || 0);
      let name = it.name || 'Construction Material';

      if (materialId) {
        const mRes = await db.query('SELECT id, vendor_id, name, price_per_unit FROM materials WHERE id = $1', [materialId]);
        if (mRes.rowCount > 0) {
          const mat = mRes.rows[0];
          vendorId = mat.vendor_id;
          name = mat.name;
          price = Number(mat.price_per_unit);
        } else {
          materialId = null;
        }
      }

      if (price <= 0) price = 1000;

      if (!itemsByVendor.has(vendorId)) {
        itemsByVendor.set(vendorId, []);
      }
      itemsByVendor.get(vendorId).push({
        material_id: materialId,
        name,
        quantity: qty,
        price,
        subtotal: price * qty
      });
    }

    const createdOrders = [];
    const deliveryFee = 3500;

    for (const [vendorId, vendorItems] of itemsByVendor.entries()) {
      const itemsSubtotal = vendorItems.reduce((sum, r) => sum + r.subtotal, 0);
      const totalAmount = itemsSubtotal + deliveryFee;

      const orderRes = await db.query(
        `INSERT INTO orders (customer_id, vendor_id, delivery_address, contact_person, contact_phone, site_notes, payment_method, total_amount, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending')`,
        [
          customerId,
          vendorId,
          delivery_address.trim(),
          (contact_person && contact_person.trim()) || req.user.name,
          (contact_phone && contact_phone.trim()) || req.user.phone || '',
          site_notes ? site_notes.trim() : null,
          payment_method || 'cash_on_delivery',
          totalAmount
        ]
      );

      const orderId = Number(orderRes.lastInsertRowid || (await db.query('SELECT last_insert_rowid() as id')).rows[0].id);

      for (const record of vendorItems) {
        await db.query(
          `INSERT INTO order_items (order_id, material_id, material_name, quantity, price_per_unit, subtotal)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [orderId, record.material_id, record.name, record.quantity, record.price, record.subtotal]
        );
      }

      const createdOrder = (await db.query('SELECT * FROM orders WHERE id = $1', [orderId])).rows[0];
      createdOrders.push(createdOrder);
    }

    res.status(201).json({
      success: true,
      message: 'Material order placed successfully!',
      order: createdOrders[0],
      orders: createdOrders
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/orders/materials (Get orders according to role)
const getMyOrders = async (req, res, next) => {
  try {
    const user = req.user;
    let sql = '';
    let params = [];

    if (user.role === 'customer') {
      sql = `
        SELECT o.*, vp.business_name as vendor_name 
        FROM orders o 
        LEFT JOIN vendor_profiles vp ON o.vendor_id = vp.id
        WHERE o.customer_id = $1 
        ORDER BY o.created_at DESC
      `;
      params = [user.id];
    } else if (user.role === 'vendor') {
      const vProfile = await db.query('SELECT id FROM vendor_profiles WHERE user_id = $1', [user.id]);
      const vendorId = vProfile.rows[0]?.id;
      if (!vendorId) {
        return res.json({ success: true, count: 0, orders: [] });
      }
      sql = `
        SELECT o.*, u.name as customer_name, u.phone as customer_phone
        FROM orders o
        JOIN users u ON o.customer_id = u.id
        WHERE o.vendor_id = $1
        ORDER BY o.created_at DESC
      `;
      params = [vendorId];
    } else {
      // Admin / Superadmin sees all
      sql = `
        SELECT o.*, u.name as customer_name, vp.business_name as vendor_name
        FROM orders o
        JOIN users u ON o.customer_id = u.id
        LEFT JOIN vendor_profiles vp ON o.vendor_id = vp.id
        ORDER BY o.created_at DESC
      `;
    }

    const result = await db.query(sql, params);
    res.json({
      success: true,
      count: result.rowCount,
      orders: result.rows
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/orders/materials/:id
const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const orderRes = await db.query(
      `SELECT o.*, u.name as customer_name, u.phone as customer_phone, vp.business_name as vendor_name, vp.phone as vendor_phone, vp.business_address as vendor_address
       FROM orders o
       JOIN users u ON o.customer_id = u.id
       LEFT JOIN vendor_profiles vp ON o.vendor_id = vp.id
       WHERE o.id = $1`,
      [id]
    );

    if (orderRes.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const order = orderRes.rows[0];
    const isAdmin = req.user.role === 'admin' || req.user.role === 'superadmin';
    const isOwnerCustomer = order.customer_id === req.user.id;
    const isOwnerVendor = req.user.role === 'vendor' && order.vendor_id === req.user.vendorProfile?.id;

    if (!isAdmin && !isOwnerCustomer && !isOwnerVendor) {
      return res.status(403).json({ success: false, message: 'You do not have permission to view this order.' });
    }

    const itemsRes = await db.query('SELECT * FROM order_items WHERE order_id = $1', [id]);

    res.json({
      success: true,
      order: {
        ...order,
        items: itemsRes.rows
      }
    });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/orders/materials/:id/status
const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const valid = ['pending', 'confirmed', 'dispatched', 'delivered', 'cancelled'];
    if (!valid.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const orderRes = await db.query('SELECT * FROM orders WHERE id = $1', [id]);
    if (orderRes.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const order = orderRes.rows[0];
    const isAdmin = req.user.role === 'admin' || req.user.role === 'superadmin';
    const isOwnerVendor = req.user.role === 'vendor' && order.vendor_id === req.user.vendorProfile?.id;

    if (!isAdmin && !isOwnerVendor) {
      return res.status(403).json({ success: false, message: 'You can only update orders assigned to your quarry.' });
    }

    await db.query('UPDATE orders SET status = $1 WHERE id = $2', [status, id]);

    res.json({
      success: true,
      message: `Order #${id} status changed to ${status}`,
      status
    });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/orders/materials/:id/cancel
const cancelOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const orderRes = await db.query('SELECT * FROM orders WHERE id = $1', [id]);
    if (orderRes.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const order = orderRes.rows[0];
    const isAdmin = req.user.role === 'admin' || req.user.role === 'superadmin';
    const isOwnerCustomer = order.customer_id === req.user.id;
    const isOwnerVendor = req.user.role === 'vendor' && order.vendor_id === req.user.vendorProfile?.id;

    if (!isAdmin && !isOwnerCustomer && !isOwnerVendor) {
      return res.status(403).json({ success: false, message: 'You do not have permission to cancel this order.' });
    }

    if (order.status === 'delivered') {
      return res.status(400).json({ success: false, message: 'Delivered orders cannot be cancelled.' });
    }

    await db.query("UPDATE orders SET status = 'cancelled' WHERE id = $1", [id]);
    res.json({ success: true, message: 'Order cancelled.' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createMaterialOrder,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder
};
