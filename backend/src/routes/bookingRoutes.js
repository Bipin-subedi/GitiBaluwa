const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.post('/vehicles', verifyToken, bookingController.createBooking);
router.get('/vehicles', verifyToken, bookingController.getMyBookings);
router.get('/vehicles/:id', verifyToken, bookingController.getBookingById);
router.patch('/vehicles/:id/status', verifyToken, requireRole('vendor', 'admin', 'superadmin'), bookingController.updateBookingStatus);
router.patch('/vehicles/:id/cancel', verifyToken, bookingController.cancelBooking);

module.exports = router;
