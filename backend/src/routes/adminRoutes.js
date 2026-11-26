const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyToken, requireRole } = require('../middleware/auth');

// All routes require admin or superadmin
router.use(verifyToken, requireRole('admin', 'superadmin'));

router.get('/vendors', adminController.getAllAdminVendors);
router.patch('/vendors/:id/approve', adminController.approveVendor);
router.get('/users', adminController.getAllUsers);
router.patch('/users/:id/status', adminController.updateUserStatus);
router.get('/orders', adminController.getAllPlatformOrders);
router.get('/bookings', adminController.getAllPlatformBookings);
router.get('/stats', adminController.getPlatformStats);
router.post('/superadmin/admins', requireRole('superadmin'), adminController.promoteToAdmin);

module.exports = router;
