const Lease       = require('../models/Lease');
const Property    = require('../models/Property');
const Tenant      = require('../models/Tenant');
const Payment     = require('../models/Payment');
const ActivityLog = require('../models/ActivityLog');

const generateMonthlyPayments = async (lease) => {
  const payments = [];
  const start = new Date(lease.startDate);
  const end   = new Date(lease.endDate);
  let current = new Date(start.getFullYear(), start.getMonth(), lease.paymentDueDay || 1);

  while (current <= end) {
    payments.push({
      lease: lease._id,
      property: lease.property,
      tenant: lease.tenant,
      owner: lease.owner,
      amount: lease.rentAmount,
      dueDate: new Date(current),
      month: current.getMonth() + 1,
      year: current.getFullYear(),
      status: current < new Date() ? 'overdue' : 'pending',
    });
    current.setMonth(current.getMonth() + 1);
  }

  if (payments.length) await Payment.insertMany(payments, { ordered: false }).catch(() => {});
};

exports.getLeases = async (req, res) => {
  const { page = 1, limit = 20, status, propertyId } = req.query;
  const query = {};
  if (req.user.role === 'owner') query.owner = req.user._id;
  if (status)     query.status   = status;
  if (propertyId) query.property = propertyId;

  const total  = await Lease.countDocuments(query);
  const leases = await Lease.find(query)
    .populate('property', 'name address rentAmount')
    .populate('tenant', 'name email phone')
    .populate('owner', 'name email')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  res.json({ success: true, data: leases, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) } });
};

exports.getLease = async (req, res) => {
  const lease = await Lease.findById(req.params.id)
    .populate('property', 'name address type rentAmount images')
    .populate('tenant', 'name email phone idType idNumber')
    .populate('owner', 'name email phone');
  if (!lease) return res.status(404).json({ success: false, message: 'Lease not found' });
  res.json({ success: true, data: lease });
};

exports.createLease = async (req, res) => {
  const { propertyId, tenantId, startDate, endDate, rentAmount, depositAmount, paymentDueDay, terms, autoRenew } = req.body;

  const [property, tenant] = await Promise.all([
    Property.findById(propertyId),
    Tenant.findById(tenantId),
  ]);
  if (!property) return res.status(404).json({ success: false, message: 'Property not found' });
  if (!tenant)   return res.status(404).json({ success: false, message: 'Tenant not found' });

  // Check no active lease exists
  const existing = await Lease.findOne({ property: propertyId, status: 'active' });
  if (existing) return res.status(400).json({ success: false, message: 'Property already has an active lease' });

  const lease = await Lease.create({
    property: propertyId, tenant: tenantId, owner: req.user._id,
    startDate, endDate, rentAmount, depositAmount, paymentDueDay: paymentDueDay || 1,
    terms, autoRenew: autoRenew || false, status: 'active',
  });

  // Update property status & currentTenant
  await Property.findByIdAndUpdate(propertyId, { status: 'occupied', currentTenant: tenantId });
  await Tenant.findByIdAndUpdate(tenantId, { property: propertyId });

  // Generate monthly payment records
  await generateMonthlyPayments(lease);

  await ActivityLog.create({ user: req.user._id, action: 'LEASE_CREATED', entity: 'lease', entityId: lease._id });
  res.status(201).json({ success: true, data: lease });
};

exports.updateLease = async (req, res) => {
  const lease = await Lease.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!lease) return res.status(404).json({ success: false, message: 'Lease not found' });
  await ActivityLog.create({ user: req.user._id, action: 'LEASE_UPDATED', entity: 'lease', entityId: lease._id });
  res.json({ success: true, data: lease });
};

exports.terminateLease = async (req, res) => {
  const { reason } = req.body;
  const lease = await Lease.findById(req.params.id);
  if (!lease) return res.status(404).json({ success: false, message: 'Lease not found' });

  lease.status = 'terminated';
  lease.terminatedAt = new Date();
  lease.terminationReason = reason || 'Terminated by owner';
  await lease.save();

  // Free up property
  await Property.findByIdAndUpdate(lease.property, { status: 'available', currentTenant: null });
  await Tenant.findByIdAndUpdate(lease.tenant, { property: null });

  // Cancel pending payments
  await Payment.updateMany({ lease: lease._id, status: 'pending' }, { status: 'waived', notes: 'Lease terminated' });

  await ActivityLog.create({ user: req.user._id, action: 'LEASE_TERMINATED', entity: 'lease', entityId: lease._id, details: reason });
  res.json({ success: true, message: 'Lease terminated successfully' });
};

exports.getExpiringLeases = async (req, res) => {
  const days = Number(req.query.days) || 30;
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() + days);
  const q = req.user.role === 'owner' ? { owner: req.user._id } : {};

  const leases = await Lease.find({ ...q, status: 'active', endDate: { $lte: cutoff, $gte: new Date() } })
    .populate('property', 'name address')
    .populate('tenant', 'name email phone')
    .sort({ endDate: 1 });

  res.json({ success: true, data: leases });
};
