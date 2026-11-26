const db = require('../config/db');
const { emitBookingUpdate, emitNewBooking } = require('../sockets/socket');

// POST /api/bookings/vehicles
const createBooking = async (req, res, next) => {
  try {
    const customerId = req.user.id;
    const { vehicle_id, start_date, end_date, delivery_address, purpose, delivery_lat, delivery_lng } = req.body;

    if (!vehicle_id || !start_date || !end_date || !delivery_address) {
      return res.status(400).json({ message: 'Vehicle, start date, end date, and job-site location are required.' });
    }

    const vRes = await db.query('SELECT * FROM vehicles WHERE id = $1', [vehicle_id]);
    if (vRes.rowCount === 0) {
      return res.status(404).json({ message: 'Vehicle not found.' });
    }

    const vehicle = vRes.rows[0];

    // Calculate total days
    const sDate = new Date(start_date);
    const eDate = new Date(end_date);
    const diffDays = Math.max(1, Math.round((eDate - sDate) / (1000 * 60 * 60 * 24)) + 1);
    const totalDays = isNaN(diffDays) ? 1 : diffDays;
    const totalAmount = totalDays * vehicle.rate_per_day;

    const bookingCode = `BK-${Math.floor(1000 + Math.random() * 9000)}`;

    const result = await db.query(
      `INSERT INTO vehicle_bookings 
        (booking_code, customer_id, vendor_id, vehicle_id, purpose, delivery_address, delivery_lat, delivery_lng, start_date, end_date, total_days, rate_per_day, total_amount, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, 'pending')`,
      [
        bookingCode,
        customerId,
        vehicle.vendor_id,
        vehicle.id,
        purpose || 'Job-site haulage and excavation',
        delivery_address,
        delivery_lat || null,
        delivery_lng || null,
        start_date,
        end_date,
        totalDays,
        vehicle.rate_per_day,
        totalAmount
      ]
    );

    const bookingId = result.lastInsertRowid || result.rows[0]?.id;

    // Log status
    await db.query(
      `INSERT INTO order_status_logs (entity_type, entity_id, old_status, new_status, changed_by, note)
       VALUES ('vehicle_booking', $1, NULL, 'pending', $2, 'Machinery booking submitted')`,
      [bookingId, customerId]
    );

    emitNewBooking(vehicle.vendor_id, {
      bookingId,
      bookingCode,
      vehicleName: vehicle.name,
      totalDays,
      totalAmount
    });

    res.status(201).json({
      success: true,
      message: 'Machinery booking created.',
      booking: {
        id: bookingId,
        bookingCode,
        totalDays,
        totalAmount,
        status: 'pending'
      }
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/bookings/vehicles
const getMyBookings = async (req, res, next) => {
  try {
    let sql = `
      SELECT b.*, v.name as vehicle_name, v.type as vehicle_type, vp.business_name as vendor_name, u.name as customer_name
      FROM vehicle_bookings b
      JOIN vehicles v ON b.vehicle_id = v.id
      JOIN vendor_profiles vp ON b.vendor_id = vp.id
      JOIN users u ON b.customer_id = u.id
    `;
    const params = [];

    if (req.user.role === 'customer') {
      params.push(req.user.id);
      sql += ' WHERE b.customer_id = $1';
    } else if (req.user.role === 'vendor') {
      params.push(req.user.vendorProfile?.id);
      sql += ' WHERE b.vendor_id = $1';
    }

    sql += ' ORDER BY b.created_at DESC';

    const result = await db.query(sql, params);

    res.json({
      success: true,
      count: result.rowCount,
      bookings: result.rows
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/bookings/vehicles/:id
const getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const sql = `
      SELECT b.*, v.name as vehicle_name, v.type as vehicle_type, v.capacity as vehicle_capacity,
             vp.business_name as vendor_name, vp.phone as vendor_phone, u.name as customer_name, u.phone as customer_phone
      FROM vehicle_bookings b
      JOIN vehicles v ON b.vehicle_id = v.id
      JOIN vendor_profiles vp ON b.vendor_id = vp.id
      JOIN users u ON b.customer_id = u.id
      WHERE b.id = $1 OR b.booking_code = $1
    `;
    const result = await db.query(sql, [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    res.json({
      success: true,
      booking: result.rows[0]
    });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/bookings/vehicles/:id/status
const updateBookingStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, note } = req.body;

    const currentBooking = await db.query('SELECT * FROM vehicle_bookings WHERE id = $1 OR booking_code = $1', [id]);
    if (currentBooking.rowCount === 0) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    const booking = currentBooking.rows[0];
    const oldStatus = booking.status;

    await db.query('UPDATE vehicle_bookings SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [status, booking.id]);

    // If active, mark vehicle as booked
    if (status === 'active' || status === 'confirmed') {
      await db.query('UPDATE vehicles SET availability_status = \'booked\' WHERE id = $1', [booking.vehicle_id]);
    } else if (status === 'completed' || status === 'cancelled') {
      await db.query('UPDATE vehicles SET availability_status = \'available\' WHERE id = $1', [booking.vehicle_id]);
    }

    await db.query(
      `INSERT INTO order_status_logs (entity_type, entity_id, old_status, new_status, changed_by, note)
       VALUES ('vehicle_booking', $1, $2, $3, $4, $5)`,
      [booking.id, oldStatus, status, req.user.id, note || `Booking status updated to ${status}`]
    );

    emitBookingUpdate(booking.id, { bookingId: booking.id, newStatus: status, note });

    res.json({ success: true, message: `Booking status updated to ${status}.` });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/bookings/vehicles/:id/cancel
const cancelBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const currentBooking = await db.query('SELECT * FROM vehicle_bookings WHERE id = $1 OR booking_code = $1', [id]);

    if (currentBooking.rowCount === 0) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    const booking = currentBooking.rows[0];
    await db.query('UPDATE vehicle_bookings SET status = \'cancelled\', updated_at = CURRENT_TIMESTAMP WHERE id = $1', [booking.id]);
    await db.query('UPDATE vehicles SET availability_status = \'available\' WHERE id = $1', [booking.vehicle_id]);

    res.json({ success: true, message: 'Booking cancelled.' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  updateBookingStatus,
  cancelBooking
};
