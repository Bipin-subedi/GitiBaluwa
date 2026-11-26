const express = require('express');
const router = express.Router();
const materialController = require('../controllers/materialController');
const { verifyToken, requireRole } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/categories', materialController.getCategories);
router.get('/my', verifyToken, requireRole('vendor', 'admin', 'superadmin'), materialController.getMyMaterials);
router.get('/', materialController.getAllMaterials);
router.get('/:id', materialController.getMaterialById);
router.post('/', verifyToken, requireRole('vendor', 'admin', 'superadmin'), upload.single('image'), materialController.createMaterial);
router.put('/:id', verifyToken, requireRole('vendor', 'admin', 'superadmin'), upload.single('image'), materialController.updateMaterial);
router.delete('/:id', verifyToken, requireRole('vendor', 'admin', 'superadmin'), materialController.deleteMaterial);

module.exports = router;
