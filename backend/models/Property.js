const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
  owner:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:        { type: String, required: true, trim: true },
  address: {
    street:  { type: String, required: true },
    city:    { type: String, required: true },
    state:   { type: String, required: true },
    zipCode: { type: String, required: true },
    country: { type: String, default: 'India' },
  },
  type:        { type: String, enum: ['apartment', 'house', 'villa', 'commercial', 'office', 'shop', 'warehouse'], required: true },
  size:        { type: Number, required: true }, // sq ft
  bedrooms:    { type: Number, default: 0 },
  bathrooms:   { type: Number, default: 0 },
  rentAmount:  { type: Number, required: true },
  depositAmount:{ type: Number, default: 0 },
  status:      { type: String, enum: ['available', 'occupied', 'maintenance', 'inactive'], default: 'available' },
  amenities:   [{ type: String }],
  images:      [{ url: String, publicId: String }],
  description: { type: String, trim: true },
  isActive:    { type: Boolean, default: true },
  currentTenant: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', default: null },
}, { timestamps: true });

propertySchema.index({ 'address.city': 1, type: 1, status: 1 });
propertySchema.index({ owner: 1 });

module.exports = mongoose.model('Property', propertySchema);
