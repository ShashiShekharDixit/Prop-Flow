const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const paymentSchema = new mongoose.Schema({
  invoiceNumber: { type: String, unique: true, default: () => `INV-${uuidv4().slice(0,8).toUpperCase()}` },
  lease:      { type: mongoose.Schema.Types.ObjectId, ref: 'Lease',    required: true },
  property:   { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
  tenant:     { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant',   required: true },
  owner:      { type: mongoose.Schema.Types.ObjectId, ref: 'User',     required: true },
  amount:     { type: Number, required: true },
  dueDate:    { type: Date, required: true },
  paidDate:   { type: Date },
  status:     { type: String, enum: ['pending', 'paid', 'overdue', 'partial', 'waived'], default: 'pending' },
  paymentMethod: { type: String, enum: ['cash', 'bank_transfer', 'upi', 'cheque', 'online', 'other'] },
  transactionId: String,
  month:      { type: Number, required: true }, // 1-12
  year:       { type: Number, required: true },
  notes:      String,
  lateFee:    { type: Number, default: 0 },
  discount:   { type: Number, default: 0 },
  receiptUrl: String,
  remindersSent: { type: Number, default: 0 },
  lastReminderAt: Date,
}, { timestamps: true });

paymentSchema.index({ lease: 1, month: 1, year: 1 }, { unique: true });
paymentSchema.index({ tenant: 1, status: 1 });
paymentSchema.index({ dueDate: 1, status: 1 });
paymentSchema.index({ owner: 1 });

module.exports = mongoose.model('Payment', paymentSchema);
