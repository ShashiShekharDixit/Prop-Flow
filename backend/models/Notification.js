const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:     { type: String, required: true },
  message:   { type: String, required: true },
  type:      { type: String, enum: ['rent_due', 'rent_overdue', 'rent_paid', 'lease_expiry', 'maintenance_update', 'maintenance_new', 'system', 'document'], required: true },
  isRead:    { type: Boolean, default: false },
  link:      String,
  metadata:  mongoose.Schema.Types.Mixed,
}, { timestamps: true });

notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
