const router = require('express').Router();
const ctrl   = require('../controllers/propertyController');
const { protect, authorize } = require('../middleware/auth');

router.get('/',         protect, ctrl.getProperties);
router.get('/stats',    protect, ctrl.getPropertyStats);
router.get('/:id',      protect, ctrl.getProperty);
router.post('/',        protect, authorize('admin','owner'), ctrl.createProperty);
router.put('/:id',      protect, authorize('admin','owner'), ctrl.updateProperty);
router.delete('/:id',   protect, authorize('admin','owner'), ctrl.deleteProperty);

module.exports = router;
