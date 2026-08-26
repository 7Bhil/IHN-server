const express = require('express');
const router = express.Router();
const { getDashboardStats, exportParticipantsCSV } = require('../controllers/dashboardController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

router.get('/stats', protect, adminOnly, getDashboardStats);
router.get('/export/participants', protect, adminOnly, exportParticipantsCSV);

module.exports = router;
