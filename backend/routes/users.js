const router = require('express').Router();
const User   = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, authorize('admin'), async (req, res) => {
  const { page=1, limit=20, role, search } = req.query;
  const q = {};
  if (role)   q.role = role;
  if (search) q.$or  = [{ name: new RegExp(search,'i') }, { email: new RegExp(search,'i') }];
  const total = await User.countDocuments(q);
  const users = await User.find(q).sort({ createdAt: -1 }).skip((page-1)*limit).limit(Number(limit));
  res.json({ success: true, data: users, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total/limit) } });
});

router.put('/:id/toggle', protect, authorize('admin'), async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  user.isActive = !user.isActive;
  await user.save();
  res.json({ success: true, data: user.toPublic() });
});

module.exports = router;
