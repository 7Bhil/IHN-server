const express = require('express');
const router = express.Router();
const {
  getFormations,
  getFormationById,
  createFormation,
  updateFormation,
  deleteFormation,
  registerForFormation,
  getFormationRegistrations,
  updateRegistrationStatus,
} = require('../controllers/formationController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');
const upload = require('../utils/upload');

router.get('/', getFormations);
router.get('/:id', getFormationById);
router.post('/:id/register', registerForFormation);

// Admin protected routes
router.post('/', protect, adminOnly, upload.single('image'), createFormation);
router.put('/:id', protect, adminOnly, upload.single('image'), updateFormation);
router.delete('/:id', protect, adminOnly, deleteFormation);
router.get('/:id/registrations', protect, adminOnly, getFormationRegistrations);
router.put('/registrations/:id/status', protect, adminOnly, updateRegistrationStatus);

module.exports = router;
