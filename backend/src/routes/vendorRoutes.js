const express = require('express');
const router = express.Router();
const vendorController = require('../controllers/vendorController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', vendorController.getAllVendors);
router.get('/:id', vendorController.getVendorById);
router.post('/profile', verifyToken, requireRole('vendor'), vendorController.updateVendorProfile);
router.get('/:id/materials', vendorController.getVendorMaterials);
router.get('/:id/vehicles', vendorController.getVendorVehicles);

module.exports = router;
