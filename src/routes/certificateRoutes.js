const express = require('express');
const router = express.Router();
const { generateCertificate, downloadCertificate, verifyCertificate } = require('../controllers/certificateController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

router.post('/generate/:registrationId', protect, adminOnly, generateCertificate);
router.get('/download/:certificateNumber', downloadCertificate);
router.get('/verify/:certificateNumber', verifyCertificate);

module.exports = router;
