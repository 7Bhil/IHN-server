const Formation = require('../models/Formation');
const FormationRegistration = require('../models/FormationRegistration');

// @desc    Get all formations catalog
// @route   GET /api/formations
// @access  Public
const getFormations = async (req, res) => {
  try {
    const formations = await Formation.find().sort({ createdAt: -1 });
    res.json(formations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single formation
// @route   GET /api/formations/:id
// @access  Public
const getFormationById = async (req, res) => {
  try {
    const formation = await Formation.findById(req.params.id);
    if (!formation) {
      return res.status(404).json({ message: 'Formation non trouvée' });
    }
    res.json(formation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a formation
// @route   POST /api/formations
// @access  Private/Admin
const createFormation = async (req, res) => {
  try {
    const { title, program, duration, price, instructor, category } = req.body;
    let image = '/uploads/default-formation.jpg';

    if (req.file) {
      image = `/uploads/${req.file.filename}`;
    }

    const formation = await Formation.create({
      title,
      program,
      duration,
      price: Number(price) || 0,
      instructor: instructor || 'Formateur IHN',
      category: category || 'Art & Musique',
      image,
    });

    res.status(201).json(formation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a formation
// @route   PUT /api/formations/:id
// @access  Private/Admin
const updateFormation = async (req, res) => {
  try {
    const formation = await Formation.findById(req.params.id);
    if (!formation) {
      return res.status(404).json({ message: 'Formation non trouvée' });
    }

    const { title, program, duration, price, instructor, category } = req.body;

    formation.title = title || formation.title;
    formation.program = program || formation.program;
    formation.duration = duration || formation.duration;
    formation.price = price !== undefined ? Number(price) : formation.price;
    formation.instructor = instructor || formation.instructor;
    formation.category = category || formation.category;

    if (req.file) {
      formation.image = `/uploads/${req.file.filename}`;
    }

    const updatedFormation = await formation.save();
    res.json(updatedFormation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a formation
// @route   DELETE /api/formations/:id
// @access  Private/Admin
const deleteFormation = async (req, res) => {
  try {
    const formation = await Formation.findById(req.params.id);
    if (!formation) {
      return res.status(404).json({ message: 'Formation non trouvée' });
    }

    await formation.deleteOne();
    await FormationRegistration.deleteMany({ formation: req.params.id });

    res.json({ message: 'Formation et ses inscriptions supprimées avec succès' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Enroll student in formation
// @route   POST /api/formations/:id/register
// @access  Public
const registerForFormation = async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    const formationId = req.params.id;

    if (!name || !email || !phone) {
      return res.status(400).json({ message: 'Tous les champs sont requis' });
    }

    const formation = await Formation.findById(formationId);
    if (!formation) {
      return res.status(404).json({ message: 'Formation non trouvée' });
    }

    const registrationCode = 'IHN-FRM-' + Math.floor(100000 + Math.random() * 900000);

    const registration = await FormationRegistration.create({
      name,
      email,
      phone,
      formation: formationId,
      paymentStatus: formation.price === 0 ? 'paid' : 'pending',
      registrationCode,
    });

    formation.enrolledCount += 1;
    await formation.save();

    res.status(201).json({
      message: 'Inscription enregistrée avec succès !',
      registration,
      formation,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get formation enrollments
// @route   GET /api/formations/:id/registrations
// @access  Private/Admin
const getFormationRegistrations = async (req, res) => {
  try {
    const registrations = await FormationRegistration.find({ formation: req.params.id }).sort({ createdAt: -1 });
    res.json(registrations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update student completion status
// @route   PUT /api/formations/registrations/:id/status
// @access  Private/Admin
const updateRegistrationStatus = async (req, res) => {
  try {
    const { completed, paymentStatus } = req.body;
    const reg = await FormationRegistration.findById(req.params.id).populate('formation');
    if (!reg) {
      return res.status(404).json({ message: 'Inscription non trouvée' });
    }

    if (completed !== undefined) {
      reg.completed = completed;
      if (completed) {
        reg.completionDate = new Date();
      }
    }

    if (paymentStatus) {
      reg.paymentStatus = paymentStatus;
    }

    await reg.save();
    res.json(reg);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getFormations,
  getFormationById,
  createFormation,
  updateFormation,
  deleteFormation,
  registerForFormation,
  getFormationRegistrations,
  updateRegistrationStatus,
};
