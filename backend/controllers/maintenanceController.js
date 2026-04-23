const Maintenance  = require('../models/Maintenance');
const Tenant       = require('../models/Tenant');
const Notification = require('../models/Notification');
const ActivityLog  = require('../models/ActivityLog');

exports.getRequests = async (req, res) => {
  const { page = 1, limit = 20, status, priority, category, propertyId } = req.query;
  const query = {};

  if (req.user.role === 'owner') query.owner = req.user._id;
  if (req.user.role === 'tenant') {
    const tenant = await Tenant.findOne({ user: req.user._id });
    if (!tenant) return res.json({ success: true, data: [], pagination: {} });
    query.tenant = tenant._id;
  }
  if (status)     query.status   = status;
  if (priority)   query.priority = priority;
  if (category)   query.category = category;
  if (propertyId) query.property = propertyId;

  const total = await Maintenance.countDocuments(query);
  const reqs  = await Maintenance.find(query)
    .populate('property', 'name address')
    .populate('tenant', 'name email phone')
    .populate('owner', 'name email')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  res.json({ success: true, data: reqs, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) } });
};

exports.getRequest = async (req, res) => {
  const req_ = await Maintenance.findById(req.params.id)
    .populate('property', 'name address')
    .populate('tenant', 'name email phone')
    .populate('owner', 'name email phone')
    .populate('statusHistory.changedBy', 'name');
  if (!req_) return res.status(404).json({ success: false, message: 'Request not found' });
  res.json({ success: true, data: req_ });
};

exports.createRequest = async (req, res) => {
  const tenant = await Tenant.findOne({ user: req.user._id });
  if (!tenant && req.user.role === 'tenant') {
    return res.status(400).json({ success: false, message: 'Tenant profile not found' });
  }
  const tenantId  = tenant ? tenant._id : req.body.tenantId;
  const tenantDoc = tenant || await Tenant.findById(req.body.tenantId);

  const mReq = await Maintenance.create({
    ...req.body,
    tenant: tenantId,
    owner: tenantDoc?.owner || req.body.ownerId,
    statusHistory: [{ status: 'pending', changedBy: req.user._id, note: 'Request submitted' }],
  });

  // Notify owner
  try {
    const io = require('../server').io;
    const notif = await Notification.create({
      recipient: mReq.owner,
      title: '🔧 New Maintenance Request',
      message: `New ${req.body.priority} priority request: ${req.body.title}`,
      type: 'maintenance_new',
    });
    io.to(`user_${mReq.owner}`).emit('notification', notif);
  } catch(_) {}

  await ActivityLog.create({ user: req.user._id, action: 'MAINTENANCE_CREATED', entity: 'maintenance', entityId: mReq._id });
  res.status(201).json({ success: true, data: mReq });
};

exports.updateRequest = async (req, res) => {
  const { status, assignedTo, estimatedCost, actualCost, scheduledDate, note } = req.body;
  const mReq = await Maintenance.findById(req.params.id).populate('tenant', 'name email user');
  if (!mReq) return res.status(404).json({ success: false, message: 'Request not found' });

  const prevStatus = mReq.status;
  Object.assign(mReq, req.body);

  if (status && status !== prevStatus) {
    mReq.statusHistory.push({ status, changedBy: req.user._id, note: note || `Status changed to ${status}` });
    if (status === 'resolved') mReq.resolvedDate = new Date();
  }
  await mReq.save();

  // Notify tenant
  if (status && status !== prevStatus && mReq.tenant?.user) {
    try {
      const io = require('../server').io;
      const notif = await Notification.create({
        recipient: mReq.tenant.user,
        title: '🔧 Maintenance Update',
        message: `Your request "${mReq.title}" status: ${status.replace('_', ' ')}`,
        type: 'maintenance_update',
      });
      io.to(`user_${mReq.tenant.user}`).emit('notification', notif);
    } catch(_) {}
  }

  await ActivityLog.create({ user: req.user._id, action: 'MAINTENANCE_UPDATED', entity: 'maintenance', entityId: mReq._id });
  res.json({ success: true, data: mReq });
};

exports.getStats = async (req, res) => {
  const ownerId = req.user.role === 'owner' ? req.user._id : null;
  const q = ownerId ? { owner: ownerId } : {};

  const [total, pending, inProgress, resolved] = await Promise.all([
    Maintenance.countDocuments(q),
    Maintenance.countDocuments({ ...q, status: 'pending' }),
    Maintenance.countDocuments({ ...q, status: 'in_progress' }),
    Maintenance.countDocuments({ ...q, status: 'resolved' }),
  ]);

  const byCategory = await Maintenance.aggregate([
    { $match: q },
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  res.json({ success: true, data: { total, pending, inProgress, resolved, byCategory } });
};
