const router = require('express').Router();
const ctrl   = require('../controllers/leaseController');
const { protect, authorize } = require('../middleware/auth');

router.get('/',                 protect, ctrl.getLeases);
router.get('/expiring',         protect, ctrl.getExpiringLeases);
router.get('/:id',              protect, ctrl.getLease);
router.post('/',                protect, authorize('admin','owner'), ctrl.createLease);
router.put('/:id',              protect, authorize('admin','owner'), ctrl.updateLease);
router.put('/:id/terminate',    protect, authorize('admin','owner'), ctrl.terminateLease);

module.exports = router;
