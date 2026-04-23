const router       = require('express').Router();
const Notification = require('../models/Notification');
const { protect }  = require('../middleware/auth');

router.get('/', protect, async (req, res) => {
  const { page=1, limit=20, unread } = req.query;
  const q = { recipient: req.user._id };
  if (unread === 'true') q.isRead = false;
  const total = await Notification.countDocuments(q);
  const notifs = await Notification.find(q).sort({ createdAt: -1 }).skip((page-1)*limit).limit(Number(limit));
  const unreadCount = await Notification.countDocuments({ recipient: req.user._id, isRead: false });
  res.json({ success: true, data: notifs, unreadCount, pagination: { page: Number(page), total, pages: Math.ceil(total/limit) } });
});

router.put('/mark-all-read', protect, async (req, res) => {
  await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true });
  res.json({ success: true });
});

router.put('/:id/read', protect, async (req, res) => {
  await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
  res.json({ success: true });
});

module.exports = router;
