const express = require('express');
const router = express.Router();
const { loginUser, getMe, seedAdmin } = require('../controllers/authController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/login', loginUser);
router.get('/me', protect, getMe);
router.post('/seed', seedAdmin);

module.exports = router;
