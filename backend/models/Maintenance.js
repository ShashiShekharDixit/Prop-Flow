const mongoose = require('mongoose');

const maintenanceSchema = new mongoose.Schema({
  property:   { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
  tenant:     { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant',   required: true },
  owner:      { type: mongoose.Schema.Types.ObjectId, ref: 'User',     required: true },
  title:      { type: String, required: true, trim: true },
  description:{ type: String, required: true },
  category:   { type: String, enum: ['plumbing', 'electrical', 'hvac', 'appliance', 'structural', 'pest', 'cleaning', 'other'], required: true },
  priority:   { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
  status:     { type: String, enum: ['pending', 'in_progress', 'resolved', 'closed', 'rejected'], default: 'pending' },
  images:     [{ url: String, publicId: String }],
  assignedTo: { type: String }, // vendor/worker name
  estimatedCost: Number,
  actualCost:    Number,
  scheduledDate: Date,
  resolvedDate:  Date,
  statusHistory: [{
    status:    String,
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    note:      String,
    changedAt: { type: Date, default: Date.now },
  }],
  tenantRating: { type: Number, min: 1, max: 5 },
  tenantFeedback: String,
}, { timestamps: true });

maintenanceSchema.index({ property: 1, status: 1 });
maintenanceSchema.index({ tenant: 1 });
maintenanceSchema.index({ owner: 1, status: 1 });

module.exports = mongoose.model('Maintenance', maintenanceSchema);
