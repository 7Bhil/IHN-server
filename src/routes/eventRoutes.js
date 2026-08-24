const express = require('express');
const router = express.Router();
const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  registerForEvent,
  getEventParticipants,
} = require('../controllers/eventController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');
const upload = require('../utils/upload');

router.get('/', getEvents);
router.get('/:id', getEventById);
router.post('/:id/register', registerForEvent);

// Admin protected routes
router.post('/', protect, adminOnly, upload.single('image'), createEvent);
router.put('/:id', protect, adminOnly, upload.single('image'), updateEvent);
router.delete('/:id', protect, adminOnly, deleteEvent);
router.get('/:id/participants', protect, adminOnly, getEventParticipants);

module.exports = router;
