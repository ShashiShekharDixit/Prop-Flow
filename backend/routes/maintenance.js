const router = require('express').Router();
const ctrl   = require('../controllers/maintenanceController');
const { protect, authorize } = require('../middleware/auth');

router.get('/',        protect, ctrl.getRequests);
router.get('/stats',   protect, ctrl.getStats);
router.get('/:id',     protect, ctrl.getRequest);
router.post('/',       protect, ctrl.createRequest);
router.put('/:id',     protect, authorize('admin','owner'), ctrl.updateRequest);

module.exports = router;
