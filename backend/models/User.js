const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6, select: false },
  role:     { type: String, enum: ['admin', 'owner', 'tenant'], default: 'tenant', required: true },
  phone:    { type: String, trim: true },
  avatar:   { type: String },
  isActive: { type: Boolean, default: true },
  lastLogin:{ type: Date },
  resetPasswordToken:   String,
  resetPasswordExpires: Date,
  notificationPrefs: {
    email:  { type: Boolean, default: true },
    inApp:  { type: Boolean, default: true },
  },
}, { timestamps: true });

// Hash password before save
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(plain) {
  return bcrypt.compare(plain, this.password);
};

userSchema.methods.toPublic = function() {
  const obj = this.toObject();
  delete obj.password;
  delete obj.resetPasswordToken;
  delete obj.resetPasswordExpires;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
