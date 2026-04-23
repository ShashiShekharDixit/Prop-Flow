const Property     = require('../models/Property');
const Lease        = require('../models/Lease');
const ActivityLog  = require('../models/ActivityLog');

const log = async (userId, action, entityId, details) => {
  try { await ActivityLog.create({ user: userId, action, entity: 'property', entityId, details }); } catch(_) {}
};

exports.getProperties = async (req, res) => {
  const { page = 1, limit = 12, status, type, city, minRent, maxRent, search } = req.query;
  const query = { isActive: true };

  if (req.user.role === 'owner') query.owner = req.user._id;
  if (status) query.status = status;
  if (type)   query.type   = type;
  if (city)   query['address.city'] = new RegExp(city, 'i');
  if (minRent || maxRent) {
    query.rentAmount = {};
    if (minRent) query.rentAmount.$gte = Number(minRent);
    if (maxRent) query.rentAmount.$lte = Number(maxRent);
  }
  if (search) query.$or = [
    { name: new RegExp(search, 'i') },
    { 'address.street': new RegExp(search, 'i') },
    { 'address.city': new RegExp(search, 'i') },
  ];

  const total = await Property.countDocuments(query);
  const props  = await Property.find(query)
    .populate('owner', 'name email phone')
    .populate('currentTenant', 'name email phone')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  res.json({ success: true, data: props, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) } });
};

exports.getProperty = async (req, res) => {
  const prop = await Property.findById(req.params.id)
    .populate('owner', 'name email phone')
    .populate('currentTenant', 'name email phone');

  if (!prop || !prop.isActive) return res.status(404).json({ success: false, message: 'Property not found' });
  if (req.user.role === 'owner' && prop.owner._id.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }
  res.json({ success: true, data: prop });
};

exports.createProperty = async (req, res) => {
  const prop = await Property.create({ ...req.body, owner: req.user._id });
  await log(req.user._id, 'PROPERTY_CREATED', prop._id, prop.name);
  res.status(201).json({ success: true, data: prop });
};

exports.updateProperty = async (req, res) => {
  let prop = await Property.findById(req.params.id);
  if (!prop) return res.status(404).json({ success: false, message: 'Property not found' });
  if (req.user.role === 'owner' && prop.owner.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }
  prop = await Property.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  await log(req.user._id, 'PROPERTY_UPDATED', prop._id, prop.name);
  res.json({ success: true, data: prop });
};

exports.deleteProperty = async (req, res) => {
  const prop = await Property.findById(req.params.id);
  if (!prop) return res.status(404).json({ success: false, message: 'Property not found' });

  // Check for active leases
  const activeLease = await Lease.findOne({ property: req.params.id, status: 'active' });
  if (activeLease) return res.status(400).json({ success: false, message: 'Cannot delete property with active lease' });

  await Property.findByIdAndUpdate(req.params.id, { isActive: false });
  await log(req.user._id, 'PROPERTY_DELETED', prop._id, prop.name);
  res.json({ success: true, message: 'Property deleted successfully' });
};

exports.getPropertyStats = async (req, res) => {
  const ownerId = req.user.role === 'admin' ? {} : { owner: req.user._id };
  const [total, available, occupied, maintenance] = await Promise.all([
    Property.countDocuments({ ...ownerId, isActive: true }),
    Property.countDocuments({ ...ownerId, isActive: true, status: 'available' }),
    Property.countDocuments({ ...ownerId, isActive: true, status: 'occupied' }),
    Property.countDocuments({ ...ownerId, isActive: true, status: 'maintenance' }),
  ]);
  res.json({ success: true, data: { total, available, occupied, maintenance, occupancyRate: total > 0 ? Math.round((occupied / total) * 100) : 0 } });
};
