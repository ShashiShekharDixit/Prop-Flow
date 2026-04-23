const router = require('express').Router();
const { protect } = require('../middleware/auth');

router.post('/upload', protect, (req, res) => {
  res.json({ success: true, message: 'Set CLOUDINARY_* in .env to enable file uploads.', url: '' });
});

module.exports = router;
