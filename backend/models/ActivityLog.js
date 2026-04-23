const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
  user:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  action:   { type: String, required: true },
  entity:   { type: String, required: true }, // 'property', 'tenant', etc.
  entityId: { type: mongoose.Schema.Types.ObjectId },
  details:  String,
  ip:       String,
  userAgent:String,
}, { timestamps: true });

activityLogSchema.index({ user: 1, createdAt: -1 });
activityLogSchema.index({ entity: 1, entityId: 1 });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
