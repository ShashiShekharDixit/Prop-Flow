const router = require('express').Router();
const ctrl   = require('../controllers/dashboardController');
const { protect, authorize } = require('../middleware/auth');

router.get('/admin',  protect, authorize('admin'),         ctrl.getAdminDashboard);
router.get('/owner',  protect, authorize('admin','owner'), ctrl.getOwnerDashboard);
router.get('/tenant', protect, authorize('tenant'),        ctrl.getTenantDashboard);

module.exports = router;
