const jwt      = require('jsonwebtoken');
const User     = require('../models/User');
const ActivityLog = require('../models/ActivityLog');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const log = async (userId, action, req) => {
  try {
    await ActivityLog.create({ user: userId, action, entity: 'auth', ip: req.ip, userAgent: req.headers['user-agent'] });
  } catch(_) {}
};

exports.register = async (req, res) => {
  const { name, email, password, role, phone } = req.body;

  // Only admin can create admin/owner accounts via API in production
  const allowedRoles = ['tenant', 'owner'];
  const userRole = allowedRoles.includes(role) ? role : 'tenant';

  const existing = await User.findOne({ email });
  if (existing) return res.status(400).json({ success: false, message: 'Email already registered' });

  const user = await User.create({ name, email, password, role: userRole, phone });
  const token = signToken(user._id);

  await log(user._id, 'REGISTERED', req);
  res.status(201).json({ success: true, token, user: user.toPublic() });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !user.isActive) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials' });

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  const token = signToken(user._id);
  await log(user._id, 'LOGIN', req);

  res.json({ success: true, token, user: user.toPublic() });
};

exports.getMe = async (req, res) => {
  res.json({ success: true, user: req.user.toPublic ? req.user.toPublic() : req.user });
};

exports.updateProfile = async (req, res) => {
  const { name, phone, notificationPrefs } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, phone, notificationPrefs },
    { new: true, runValidators: true }
  );
  await log(user._id, 'PROFILE_UPDATED', req);
  res.json({ success: true, user: user.toPublic() });
};

exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  const ok = await user.comparePassword(currentPassword);
  if (!ok) return res.status(400).json({ success: false, message: 'Current password is incorrect' });
  user.password = newPassword;
  await user.save();
  await log(user._id, 'PASSWORD_CHANGED', req);
  res.json({ success: true, message: 'Password updated successfully' });
};
