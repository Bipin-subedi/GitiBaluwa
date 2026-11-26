const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.post('/materials', verifyToken, orderController.createMaterialOrder);
router.get('/materials', verifyToken, orderController.getMyOrders);
router.get('/materials/:id', verifyToken, orderController.getOrderById);
router.patch('/materials/:id/status', verifyToken, requireRole('vendor', 'admin', 'superadmin'), orderController.updateOrderStatus);
router.patch('/materials/:id/cancel', verifyToken, orderController.cancelOrder);

module.exports = router;
