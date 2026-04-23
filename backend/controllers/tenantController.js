const Tenant      = require('../models/Tenant');
const Property    = require('../models/Property');
const Lease       = require('../models/Lease');
const User        = require('../models/User');
const ActivityLog = require('../models/ActivityLog');

exports.getTenants = async (req, res) => {
  const { page = 1, limit = 20, search, propertyId, isActive } = req.query;
  const query = {};

  if (req.user.role === 'owner') query.owner = req.user._id;
  if (propertyId) query.property = propertyId;
  if (isActive !== undefined) query.isActive = isActive === 'true';
  if (search) query.$or = [
    { name: new RegExp(search, 'i') },
    { email: new RegExp(search, 'i') },
    { phone: new RegExp(search, 'i') },
  ];

  const total   = await Tenant.countDocuments(query);
  const tenants = await Tenant.find(query)
    .populate('property', 'name address')
    .populate('owner', 'name email')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  res.json({ success: true, data: tenants, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) } });
};

exports.getTenant = async (req, res) => {
  const tenant = await Tenant.findById(req.params.id)
    .populate('property', 'name address type rentAmount')
    .populate('owner', 'name email phone')
    .populate('user', 'name email lastLogin');

  if (!tenant) return res.status(404).json({ success: false, message: 'Tenant not found' });

  // Get lease history
  const leases = await Lease.find({ tenant: tenant._id }).populate('property', 'name address').sort({ createdAt: -1 });

  res.json({ success: true, data: { ...tenant.toObject(), leases } });
};

exports.createTenant = async (req, res) => {
  const { name, email, phone, idType, idNumber, emergencyContact, propertyId } = req.body;

  // Optionally create a user account for the tenant
  let userId;
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    userId = existingUser._id;
  } else {
    const tempPassword = Math.random().toString(36).slice(-8) + 'A1!';
    const newUser = await User.create({ name, email, password: tempPassword, role: 'tenant', phone });
    userId = newUser._id;
  }

  const tenant = await Tenant.create({
    user: userId, owner: req.user._id, property: propertyId || null,
    name, email, phone, idType, idNumber, emergencyContact,
  });

  await ActivityLog.create({ user: req.user._id, action: 'TENANT_CREATED', entity: 'tenant', entityId: tenant._id, details: name });
  res.status(201).json({ success: true, data: tenant });
};

exports.updateTenant = async (req, res) => {
  const tenant = await Tenant.findById(req.params.id);
  if (!tenant) return res.status(404).json({ success: false, message: 'Tenant not found' });
  if (req.user.role === 'owner' && tenant.owner.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }
  const updated = await Tenant.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  await ActivityLog.create({ user: req.user._id, action: 'TENANT_UPDATED', entity: 'tenant', entityId: tenant._id });
  res.json({ success: true, data: updated });
};

exports.deleteTenant = async (req, res) => {
  const tenant = await Tenant.findById(req.params.id);
  if (!tenant) return res.status(404).json({ success: false, message: 'Tenant not found' });
  const activeLease = await Lease.findOne({ tenant: req.params.id, status: 'active' });
  if (activeLease) return res.status(400).json({ success: false, message: 'Cannot delete tenant with active lease' });
  await Tenant.findByIdAndUpdate(req.params.id, { isActive: false });
  await ActivityLog.create({ user: req.user._id, action: 'TENANT_DELETED', entity: 'tenant', entityId: tenant._id });
  res.json({ success: true, message: 'Tenant deactivated' });
};
