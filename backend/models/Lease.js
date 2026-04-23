const mongoose = require('mongoose');

const leaseSchema = new mongoose.Schema({
  property:   { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
  tenant:     { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant',   required: true },
  owner:      { type: mongoose.Schema.Types.ObjectId, ref: 'User',     required: true },
  startDate:  { type: Date, required: true },
  endDate:    { type: Date, required: true },
  rentAmount: { type: Number, required: true },
  depositAmount: { type: Number, default: 0 },
  depositPaid:   { type: Boolean, default: false },
  paymentDueDay: { type: Number, default: 1, min: 1, max: 28 }, // day of month rent is due
  status:     { type: String, enum: ['active', 'expired', 'terminated', 'pending'], default: 'active' },
  terms:      { type: String },
  documentUrl:{ type: String },
  autoRenew:  { type: Boolean, default: false },
  renewalNoticeDays: { type: Number, default: 30 },
  terminatedAt:  Date,
  terminationReason: String,
}, { timestamps: true });

leaseSchema.index({ property: 1, status: 1 });
leaseSchema.index({ tenant: 1 });
leaseSchema.index({ endDate: 1 });

module.exports = mongoose.model('Lease', leaseSchema);
