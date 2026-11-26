const express = require('express');
const router = express.Router();
const vehicleController = require('../controllers/vehicleController');
const { verifyToken, requireRole } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', vehicleController.getAllVehicles);
router.get('/:id', vehicleController.getVehicleById);
router.post('/', verifyToken, requireRole('vendor', 'admin', 'superadmin'), upload.single('image'), vehicleController.createVehicle);
router.put('/:id', verifyToken, requireRole('vendor', 'admin', 'superadmin'), upload.single('image'), vehicleController.updateVehicle);
router.delete('/:id', verifyToken, requireRole('vendor', 'admin', 'superadmin'), vehicleController.deleteVehicle);

module.exports = router;
