const mongoose = require('mongoose');

const tenantSchema = new mongoose.Schema({
  user:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  owner:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  property:   { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
  name:       { type: String, required: true, trim: true },
  email:      { type: String, required: true, lowercase: true, trim: true },
  phone:      { type: String, required: true },
  idType:     { type: String, enum: ['aadhaar', 'pan', 'passport', 'driving_license', 'voter_id'], required: true },
  idNumber:   { type: String, required: true },
  idProofUrl: { type: String },
  emergencyContact: {
    name:  String,
    phone: String,
    relation: String,
  },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

tenantSchema.index({ owner: 1, email: 1 });
tenantSchema.index({ property: 1 });

module.exports = mongoose.model('Tenant', tenantSchema);
