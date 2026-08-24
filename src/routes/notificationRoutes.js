const express = require('express');
const router = express.Router();
const { subscribeNewsletter, sendBulkNotification, getNotificationLogs } = require('../controllers/notificationController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

router.post('/subscribe', subscribeNewsletter);
router.post('/send-bulk', protect, adminOnly, sendBulkNotification);
router.get('/logs', protect, adminOnly, getNotificationLogs);

module.exports = router;
