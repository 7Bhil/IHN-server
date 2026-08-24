const Event = require('../models/Event');
const Participant = require('../models/Participant');

// @desc    Get all events
// @route   GET /api/events
// @access  Public
const getEvents = async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Public
const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Événement non trouvé' });
    }
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create an event
// @route   POST /api/events
// @access  Private/Admin
const createEvent = async (req, res) => {
  try {
    const { title, description, date, location, capacity, category } = req.body;
    let image = '/uploads/default-event.jpg';

    if (req.file) {
      image = `/uploads/${req.file.filename}`;
    }

    const event = await Event.create({
      title,
      description,
      date,
      location,
      capacity: capacity || 100,
      category: category || 'Culture & Arts',
      image,
    });

    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update an event
// @route   PUT /api/events/:id
// @access  Private/Admin
const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Événement non trouvé' });
    }

    const { title, description, date, location, capacity, category } = req.body;

    event.title = title || event.title;
    event.description = description || event.description;
    event.date = date || event.date;
    event.location = location || event.location;
    event.capacity = capacity || event.capacity;
    event.category = category || event.category;

    if (req.file) {
      event.image = `/uploads/${req.file.filename}`;
    }

    const updatedEvent = await event.save();
    res.json(updatedEvent);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete an event
// @route   DELETE /api/events/:id
// @access  Private/Admin
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Événement non trouvé' });
    }

    await event.deleteOne();
    await Participant.deleteMany({ event: req.params.id });

    res.json({ message: 'Événement et ses inscriptions supprimés avec succès' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Register participant for an event
// @route   POST /api/events/:id/register
// @access  Public
const registerForEvent = async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    const eventId = req.params.id;

    if (!name || !email || !phone) {
      return res.status(400).json({ message: 'Nom, e-mail et numéro de téléphone sont requis' });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Événement non trouvé' });
    }

    // Check capacity
    if (event.registeredCount >= event.capacity) {
      return res.status(400).json({ message: 'Désolé, cet événement est complet !' });
    }

    // Check if participant already registered for this event
    const existing = await Participant.findOne({ email: email.toLowerCase(), event: eventId });
    if (existing) {
      return res.status(400).json({ message: 'Vous êtes déjà inscrit(e) à cet événement' });
    }

    const confirmationCode = 'IHN-EVT-' + Math.floor(100000 + Math.random() * 900000);

    const participant = await Participant.create({
      name,
      email,
      phone,
      event: eventId,
      confirmationCode,
    });

    event.registeredCount += 1;
    await event.save();

    res.status(201).json({
      message: 'Inscription enregistrée avec succès !',
      participant,
      eventTitle: event.title,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get event participants
// @route   GET /api/events/:id/participants
// @access  Private/Admin
const getEventParticipants = async (req, res) => {
  try {
    const participants = await Participant.find({ event: req.params.id }).sort({ createdAt: -1 });
    res.json(participants);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  registerForEvent,
  getEventParticipants,
};
