require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const User     = require('../models/User');
const Property = require('../models/Property');
const Tenant   = require('../models/Tenant');
const Lease    = require('../models/Lease');
const Payment  = require('../models/Payment');
const Maintenance = require('../models/Maintenance');

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/propflow');
  console.log('Connected. Seeding...');

  await Promise.all([User, Property, Tenant, Lease, Payment, Maintenance].map(M => M.deleteMany({})));

  // Admin
  const admin = await User.create({ name: 'Super Admin', email: 'admin@propflow.com', password: 'Admin@123', role: 'admin', phone: '9000000000' });

  // Owner
  const owner = await User.create({ name: 'Rajesh Sharma', email: 'owner@propflow.com', password: 'Owner@123', role: 'owner', phone: '9111111111' });

  // Tenant users
  const tUser1 = await User.create({ name: 'Priya Patel', email: 'tenant1@propflow.com', password: 'Tenant@123', role: 'tenant', phone: '9222222222' });
  const tUser2 = await User.create({ name: 'Amit Kumar', email: 'tenant2@propflow.com', password: 'Tenant@123', role: 'tenant', phone: '9333333333' });

  // Properties
  const p1 = await Property.create({ owner: owner._id, name: 'Sunrise Apartment 2B', address: { street: '12 MG Road', city: 'Bangalore', state: 'Karnataka', zipCode: '560001' }, type: 'apartment', size: 1200, bedrooms: 2, bathrooms: 2, rentAmount: 25000, depositAmount: 75000, status: 'occupied', amenities: ['Parking', 'Gym', 'Security'], description: 'Modern 2BHK in prime location' });
  const p2 = await Property.create({ owner: owner._id, name: 'Green Villa 3B', address: { street: '45 Indiranagar', city: 'Bangalore', state: 'Karnataka', zipCode: '560038' }, type: 'villa', size: 2500, bedrooms: 3, bathrooms: 3, rentAmount: 45000, depositAmount: 135000, status: 'occupied', amenities: ['Garden', 'Parking', 'Pool'] });
  const p3 = await Property.create({ owner: owner._id, name: 'Skyline Office Suite', address: { street: '7 Whitefield', city: 'Bangalore', state: 'Karnataka', zipCode: '560066' }, type: 'office', size: 800, rentAmount: 35000, depositAmount: 70000, status: 'available' });

  // Tenants
  const t1 = await Tenant.create({ user: tUser1._id, owner: owner._id, property: p1._id, name: 'Priya Patel', email: 'tenant1@propflow.com', phone: '9222222222', idType: 'aadhaar', idNumber: '1234-5678-9012', emergencyContact: { name: 'Ramesh Patel', phone: '9400000001', relation: 'Father' } });
  const t2 = await Tenant.create({ user: tUser2._id, owner: owner._id, property: p2._id, name: 'Amit Kumar', email: 'tenant2@propflow.com', phone: '9333333333', idType: 'pan', idNumber: 'ABCDE1234F', emergencyContact: { name: 'Sunita Kumar', phone: '9400000002', relation: 'Wife' } });

  await Property.findByIdAndUpdate(p1._id, { currentTenant: t1._id });
  await Property.findByIdAndUpdate(p2._id, { currentTenant: t2._id });

  // Leases
  const now  = new Date();
  const l1   = await Lease.create({ property: p1._id, tenant: t1._id, owner: owner._id, startDate: new Date('2024-01-01'), endDate: new Date('2024-12-31'), rentAmount: 25000, depositAmount: 75000, depositPaid: true, paymentDueDay: 5, status: 'active' });
  const l2   = await Lease.create({ property: p2._id, tenant: t2._id, owner: owner._id, startDate: new Date('2024-03-01'), endDate: new Date('2025-02-28'), rentAmount: 45000, depositAmount: 135000, depositPaid: true, paymentDueDay: 1, status: 'active' });

  // Payments (last 3 months)
  const months = [{ m: now.getMonth()-1 || 12, y: now.getMonth() === 0 ? now.getFullYear()-1 : now.getFullYear() }, { m: now.getMonth() || 12, y: now.getFullYear() }, { m: now.getMonth()+1, y: now.getFullYear() }];
  for (const { m, y } of months) {
    const due = new Date(y, m-1, 5);
    await Payment.create({ lease: l1._id, property: p1._id, tenant: t1._id, owner: owner._id, amount: 25000, dueDate: due, month: m, year: y, status: due < now ? 'paid' : 'pending', paidDate: due < now ? due : undefined, paymentMethod: due < now ? 'bank_transfer' : undefined });
  }
  for (const { m, y } of months) {
    const due = new Date(y, m-1, 1);
    await Payment.create({ lease: l2._id, property: p2._id, tenant: t2._id, owner: owner._id, amount: 45000, dueDate: due, month: m, year: y, status: due < now ? 'paid' : 'overdue', paidDate: due < now ? due : undefined, paymentMethod: due < now ? 'upi' : undefined });
  }

  // Maintenance
  await Maintenance.create({ property: p1._id, tenant: t1._id, owner: owner._id, title: 'Leaking kitchen tap', description: 'The kitchen tap has been leaking since last week. Needs immediate fix.', category: 'plumbing', priority: 'high', status: 'in_progress', assignedTo: 'Raju Plumber', scheduledDate: new Date(Date.now() + 2*24*60*60*1000), statusHistory: [{ status: 'pending', note: 'Request raised' }, { status: 'in_progress', note: 'Plumber assigned' }] });
  await Maintenance.create({ property: p2._id, tenant: t2._id, owner: owner._id, title: 'AC not cooling', description: 'The living room AC is not cooling properly despite being set to 18°C.', category: 'hvac', priority: 'medium', status: 'pending', statusHistory: [{ status: 'pending', note: 'Request raised' }] });
  await Maintenance.create({ property: p1._id, tenant: t1._id, owner: owner._id, title: 'Broken window latch', description: 'Bedroom window latch is broken and cannot be closed properly.', category: 'structural', priority: 'low', status: 'resolved', resolvedDate: new Date(), statusHistory: [{ status: 'pending', note: 'Request raised' }, { status: 'resolved', note: 'Latch replaced' }] });

  console.log('✅ Seed complete!\n');
  console.log('Login credentials:');
  console.log('  Admin  : admin@propflow.com  / Admin@123');
  console.log('  Owner  : owner@propflow.com  / Owner@123');
  console.log('  Tenant1: tenant1@propflow.com / Tenant@123');
  console.log('  Tenant2: tenant2@propflow.com / Tenant@123');
  process.exit(0);
};

seed().catch(e => { console.error(e); process.exit(1); });
