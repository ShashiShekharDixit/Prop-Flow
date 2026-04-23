const cron     = require('node-cron');
const Payment  = require('../models/Payment');
const Lease    = require('../models/Lease');
const Notification = require('../models/Notification');
const Tenant   = require('../models/Tenant');

exports.setupCronJobs = () => {
  // Mark overdue payments — runs daily at 1 AM
  cron.schedule('0 1 * * *', async () => {
    console.log('[CRON] Checking overdue payments...');
    const now = new Date();
    const result = await Payment.updateMany(
      { status: 'pending', dueDate: { $lt: now } },
      { status: 'overdue' }
    );
    console.log(`[CRON] Marked ${result.modifiedCount} payments as overdue`);
  });

  // Send rent due reminders — runs daily at 9 AM
  cron.schedule('0 9 * * *', async () => {
    console.log('[CRON] Sending rent reminders...');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date(tomorrow);
    dayAfter.setDate(dayAfter.getDate() + 3);

    const upcoming = await Payment.find({
      status: 'pending',
      dueDate: { $gte: tomorrow, $lte: dayAfter },
    }).populate('tenant', 'user name').populate('property', 'name');

    for (const payment of upcoming) {
      if (!payment.tenant?.user) continue;
      await Notification.create({
        recipient: payment.tenant.user,
        title: '⏰ Rent Due Soon',
        message: `Your rent of ₹${payment.amount} for ${payment.property?.name} is due on ${new Date(payment.dueDate).toLocaleDateString('en-IN')}`,
        type: 'rent_due',
      });
      payment.remindersSent = (payment.remindersSent || 0) + 1;
      payment.lastReminderAt = new Date();
      await payment.save();
    }
    console.log(`[CRON] Sent ${upcoming.length} rent reminders`);
  });

  // Lease expiry alerts — runs every Sunday at 8 AM
  cron.schedule('0 8 * * 0', async () => {
    console.log('[CRON] Checking lease expiry...');
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() + 30);

    const expiring = await Lease.find({
      status: 'active',
      endDate: { $lte: cutoff, $gte: new Date() },
    }).populate('tenant').populate('owner');

    for (const lease of expiring) {
      const tenant = await Tenant.findById(lease.tenant);
      const daysLeft = Math.ceil((new Date(lease.endDate) - new Date()) / (1000*60*60*24));

      if (tenant?.user) {
        await Notification.create({
          recipient: tenant.user,
          title: '📅 Lease Expiring Soon',
          message: `Your lease expires in ${daysLeft} days. Please contact your landlord to renew.`,
          type: 'lease_expiry',
        });
      }
      if (lease.owner?._id) {
        await Notification.create({
          recipient: lease.owner._id,
          title: '📅 Lease Expiring Soon',
          message: `A lease is expiring in ${daysLeft} days. Review and renew if needed.`,
          type: 'lease_expiry',
        });
      }
    }
    console.log(`[CRON] Processed ${expiring.length} expiring leases`);
  });

  console.log('✅ Cron jobs scheduled');
};
