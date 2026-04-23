const Notification = require('../models/Notification');
const User         = require('../models/User');

exports.sendNotification = async ({ recipientId, title, message, type, link, metadata, io }) => {
  try {
    const notif = await Notification.create({ recipient: recipientId, title, message, type, link, metadata });
    if (io) io.to(`user_${recipientId}`).emit('notification', notif);
    return notif;
  } catch(err) {
    console.error('Notification error:', err.message);
  }
};

exports.sendBulkNotifications = async ({ recipientIds, title, message, type, io }) => {
  try {
    const docs = recipientIds.map(id => ({ recipient: id, title, message, type }));
    const notifs = await Notification.insertMany(docs);
    if (io) {
      notifs.forEach(n => io.to(`user_${n.recipient}`).emit('notification', n));
    }
  } catch(err) {
    console.error('Bulk notification error:', err.message);
  }
};
