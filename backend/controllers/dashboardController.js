const Property    = require('../models/Property');
const Tenant      = require('../models/Tenant');
const Lease       = require('../models/Lease');
const Payment     = require('../models/Payment');
const Maintenance = require('../models/Maintenance');
const ActivityLog = require('../models/ActivityLog');

exports.getAdminDashboard = async (req, res) => {
  const now = new Date();
  const thisMonth = now.getMonth() + 1;
  const thisYear  = now.getFullYear();
  const lastMonth = thisMonth === 1 ? 12 : thisMonth - 1;
  const lastYear  = thisMonth === 1 ? thisYear - 1 : thisYear;

  const [
    totalProperties, totalTenants, totalLeases,
    thisMonthRevenue, lastMonthRevenue,
    pendingPayments, overduePayments,
    pendingMaintenance, inProgressMaintenance,
    recentActivity,
  ] = await Promise.all([
    Property.countDocuments({ isActive: true }),
    Tenant.countDocuments({ isActive: true }),
    Lease.countDocuments({ status: 'active' }),
    Payment.aggregate([{ $match: { status: 'paid', month: thisMonth, year: thisYear } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    Payment.aggregate([{ $match: { status: 'paid', month: lastMonth, year: lastYear } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    Payment.countDocuments({ status: 'pending' }),
    Payment.countDocuments({ status: 'overdue' }),
    Maintenance.countDocuments({ status: 'pending' }),
    Maintenance.countDocuments({ status: 'in_progress' }),
    ActivityLog.find().populate('user', 'name role').sort({ createdAt: -1 }).limit(10),
  ]);

  const [propStats] = await Promise.all([
    Property.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);

  const monthlyRevenue = await Payment.aggregate([
    { $match: { status: 'paid' } },
    { $group: { _id: { month: '$month', year: '$year' }, revenue: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
    { $limit: 12 },
  ]);

  const expiringLeases = await Lease.find({
    status: 'active',
    endDate: { $lte: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000), $gte: now },
  }).populate('property', 'name').populate('tenant', 'name').limit(5);

  res.json({
    success: true,
    data: {
      stats: {
        totalProperties, totalTenants, totalLeases,
        thisMonthRevenue: thisMonthRevenue[0]?.total || 0,
        lastMonthRevenue: lastMonthRevenue[0]?.total || 0,
        revenueGrowth: lastMonthRevenue[0]?.total
          ? (((thisMonthRevenue[0]?.total || 0) - lastMonthRevenue[0].total) / lastMonthRevenue[0].total * 100).toFixed(1)
          : 0,
        pendingPayments, overduePayments,
        pendingMaintenance, inProgressMaintenance,
      },
      propertyBreakdown: propStats,
      monthlyRevenue,
      expiringLeases,
      recentActivity,
    },
  });
};

exports.getOwnerDashboard = async (req, res) => {
  const ownerId   = req.user._id;
  const now       = new Date();
  const thisMonth = now.getMonth() + 1;
  const thisYear  = now.getFullYear();

  const [
    myProperties, activeTenants, activeLeases,
    thisMonthRevenue, pendingPayments, overduePayments,
    openMaintenance,
  ] = await Promise.all([
    Property.countDocuments({ owner: ownerId, isActive: true }),
    Tenant.countDocuments({ owner: ownerId, isActive: true }),
    Lease.countDocuments({ owner: ownerId, status: 'active' }),
    Payment.aggregate([{ $match: { owner: ownerId, status: 'paid', month: thisMonth, year: thisYear } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    Payment.countDocuments({ owner: ownerId, status: 'pending' }),
    Payment.countDocuments({ owner: ownerId, status: 'overdue' }),
    Maintenance.countDocuments({ owner: ownerId, status: { $in: ['pending', 'in_progress'] } }),
  ]);

  const recentPayments = await Payment.find({ owner: ownerId })
    .populate('property', 'name').populate('tenant', 'name')
    .sort({ createdAt: -1 }).limit(5);

  const monthlyRevenue = await Payment.aggregate([
    { $match: { owner: ownerId, status: 'paid' } },
    { $group: { _id: { month: '$month', year: '$year' }, revenue: { $sum: '$amount' } } },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
    { $limit: 6 },
  ]);

  const expiringLeases = await Lease.find({
    owner: ownerId, status: 'active',
    endDate: { $lte: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000), $gte: now },
  }).populate('property', 'name').populate('tenant', 'name email phone').limit(5);

  const properties = await Property.find({ owner: ownerId, isActive: true })
    .populate('currentTenant', 'name email').select('name address status rentAmount type images');

  res.json({
    success: true,
    data: {
      stats: { myProperties, activeTenants, activeLeases, thisMonthRevenue: thisMonthRevenue[0]?.total || 0, pendingPayments, overduePayments, openMaintenance },
      monthlyRevenue,
      recentPayments,
      expiringLeases,
      properties,
    },
  });
};

exports.getTenantDashboard = async (req, res) => {
  const Tenant2 = require('../models/Tenant');
  const tenant  = await Tenant2.findOne({ user: req.user._id });
  if (!tenant) return res.json({ success: true, data: { noProfile: true } });

  const [activeLease, payments, maintenanceRequests] = await Promise.all([
    Lease.findOne({ tenant: tenant._id, status: 'active' }).populate('property', 'name address type rentAmount images'),
    Payment.find({ tenant: tenant._id }).sort({ dueDate: -1 }).limit(6).populate('property', 'name'),
    Maintenance.find({ tenant: tenant._id }).sort({ createdAt: -1 }).limit(5).populate('property', 'name'),
  ]);

  const overduePmts  = payments.filter(p => p.status === 'overdue').length;
  const pendingPmts  = payments.filter(p => p.status === 'pending').length;

  res.json({
    success: true,
    data: { tenant, activeLease, payments, maintenanceRequests, stats: { overduePmts, pendingPmts, openMaintenance: maintenanceRequests.filter(m => m.status !== 'resolved').length } },
  });
};
