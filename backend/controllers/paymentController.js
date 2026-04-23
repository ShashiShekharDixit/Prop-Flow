const Payment      = require('../models/Payment');
const Lease        = require('../models/Lease');
const Tenant       = require('../models/Tenant');
const Property     = require('../models/Property');
const Notification = require('../models/Notification');
const ActivityLog  = require('../models/ActivityLog');
const { generateInvoicePDF } = require('../services/pdfService');
const { sendNotification }   = require('../services/notificationService');

exports.getPayments = async (req, res) => {
  const { page = 1, limit = 20, status, month, year, propertyId } = req.query;
  const query = {};

  if (req.user.role === 'owner')  query.owner  = req.user._id;
  if (req.user.role === 'tenant') {
    const tenant = await Tenant.findOne({ user: req.user._id });
    if (!tenant) return res.json({ success: true, data: [], pagination: {} });
    query.tenant = tenant._id;
  }
  if (status)     query.status   = status;
  if (month)      query.month    = Number(month);
  if (year)       query.year     = Number(year);
  if (propertyId) query.property = propertyId;

  const total    = await Payment.countDocuments(query);
  const payments = await Payment.find(query)
    .populate('property', 'name address')
    .populate('tenant', 'name email')
    .populate('lease', 'startDate endDate')
    .sort({ dueDate: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  res.json({ success: true, data: payments, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) } });
};

exports.getPayment = async (req, res) => {
  const payment = await Payment.findById(req.params.id)
    .populate('property', 'name address rentAmount')
    .populate('tenant', 'name email phone')
    .populate('owner', 'name email phone')
    .populate('lease');
  if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });
  res.json({ success: true, data: payment });
};

exports.createPayment = async (req, res) => {
  const { leaseId, month, year, amount, dueDate, notes } = req.body;
  const lease = await Lease.findById(leaseId).populate('property tenant');
  if (!lease) return res.status(404).json({ success: false, message: 'Lease not found' });

  const existing = await Payment.findOne({ lease: leaseId, month, year });
  if (existing) return res.status(400).json({ success: false, message: 'Payment for this month already exists' });

  const payment = await Payment.create({
    lease: leaseId, property: lease.property._id, tenant: lease.tenant._id,
    owner: lease.owner, amount: amount || lease.rentAmount,
    dueDate: new Date(dueDate), month, year, notes,
    status: 'pending',
  });

  await ActivityLog.create({ user: req.user._id, action: 'PAYMENT_CREATED', entity: 'payment', entityId: payment._id });
  res.status(201).json({ success: true, data: payment });
};

exports.recordPayment = async (req, res) => {
  const { paymentMethod, transactionId, paidDate, notes, lateFee, discount } = req.body;
  const payment = await Payment.findById(req.params.id)
    .populate('property', 'name')
    .populate('tenant', 'name email');

  if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });

  payment.status        = 'paid';
  payment.paidDate      = paidDate ? new Date(paidDate) : new Date();
  payment.paymentMethod = paymentMethod;
  payment.transactionId = transactionId;
  if (notes)    payment.notes    = notes;
  if (lateFee)  payment.lateFee  = lateFee;
  if (discount) payment.discount = discount;
  await payment.save();

  // Send notification to tenant (if linked user)
  const io = require('../server').io;
  try {
    const notif = await Notification.create({
      recipient: payment.tenant.user || payment.owner,
      title: 'Payment Received ✅',
      message: `Your rent payment of ₹${payment.amount} for ${payment.property.name} has been recorded.`,
      type: 'rent_paid',
    });
    io.to(`user_${payment.tenant.user}`).emit('notification', notif);
  } catch(_) {}

  await ActivityLog.create({ user: req.user._id, action: 'PAYMENT_RECORDED', entity: 'payment', entityId: payment._id });
  res.json({ success: true, data: payment });
};

exports.getInvoicePDF = async (req, res) => {
  const payment = await Payment.findById(req.params.id)
    .populate('property', 'name address rentAmount')
    .populate('tenant', 'name email phone')
    .populate('owner', 'name email phone')
    .populate('lease');

  if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });

  const pdfBuffer = await generateInvoicePDF(payment);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=invoice-${payment.invoiceNumber}.pdf`);
  res.send(pdfBuffer);
};

exports.getPaymentSummary = async (req, res) => {
  const ownerId = req.user.role === 'owner' ? req.user._id : null;
  const baseQuery = ownerId ? { owner: ownerId } : {};
  const now = new Date();

  const [totalCollected, pending, overdue] = await Promise.all([
    Payment.aggregate([{ $match: { ...baseQuery, status: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    Payment.countDocuments({ ...baseQuery, status: 'pending' }),
    Payment.countDocuments({ ...baseQuery, status: 'overdue' }),
  ]);

  // Monthly revenue for last 6 months
  const monthlyRevenue = await Payment.aggregate([
    { $match: { ...baseQuery, status: 'paid' } },
    { $group: { _id: { month: '$month', year: '$year' }, revenue: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { '_id.year': -1, '_id.month': -1 } },
    { $limit: 6 },
  ]);

  res.json({
    success: true,
    data: {
      totalCollected: totalCollected[0]?.total || 0,
      pending, overdue,
      monthlyRevenue: monthlyRevenue.reverse(),
    },
  });
};
