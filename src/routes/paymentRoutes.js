const express = require('express');
const router = express.Router();
const { initiatePayment, verifyPayment, getPaymentHistory } = require('../controllers/paymentController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

router.post('/initiate', initiatePayment);
router.post('/verify', verifyPayment);
router.get('/history', protect, adminOnly, getPaymentHistory);

module.exports = router;
