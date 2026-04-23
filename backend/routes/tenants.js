const router = require('express').Router();
const ctrl   = require('../controllers/tenantController');
const { protect, authorize } = require('../middleware/auth');

router.get('/',         protect, ctrl.getTenants);
router.get('/:id',      protect, ctrl.getTenant);
router.post('/',        protect, authorize('admin','owner'), ctrl.createTenant);
router.put('/:id',      protect, authorize('admin','owner'), ctrl.updateTenant);
router.delete('/:id',   protect, authorize('admin','owner'), ctrl.deleteTenant);

module.exports = router;
