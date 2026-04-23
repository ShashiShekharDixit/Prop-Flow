const router = require('express').Router();
const ctrl   = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');

router.get('/',              protect, ctrl.getPayments);
router.get('/summary',       protect, ctrl.getPaymentSummary);
router.get('/:id',           protect, ctrl.getPayment);
router.get('/:id/invoice',   protect, ctrl.getInvoicePDF);
router.post('/',             protect, authorize('admin','owner'), ctrl.createPayment);
router.put('/:id/record',    protect, authorize('admin','owner'), ctrl.recordPayment);

module.exports = router;
