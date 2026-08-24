const Event = require('../models/Event');
const Participant = require('../models/Participant');
const Formation = require('../models/Formation');
const FormationRegistration = require('../models/FormationRegistration');
const Payment = require('../models/Payment');

// @desc    Get Admin Dashboard Stats & KPIs
// @route   GET /api/dashboard/stats
// @access  Private/Admin
const getDashboardStats = async (req, res) => {
  try {
    const totalEvents = await Event.countDocuments();
    const totalEventParticipants = await Participant.countDocuments();
    const totalFormations = await Formation.countDocuments();
    const totalFormationStudents = await FormationRegistration.countDocuments();

    const payments = await Payment.find({ status: 'successful' });
    const totalRevenue = payments.reduce((acc, p) => acc + (p.amount || 0), 0);

    const recentParticipants = await Participant.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('event', 'title');

    const recentStudents = await FormationRegistration.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('formation', 'title price');

    res.json({
      kpis: {
        totalEvents,
        totalEventParticipants,
        totalFormations,
        totalFormationStudents,
        totalRevenue,
      },
      recentParticipants,
      recentStudents,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Export all participants & students to CSV
// @route   GET /api/dashboard/export/participants
// @access  Private/Admin
const exportParticipantsCSV = async (req, res) => {
  try {
    const eventParticipants = await Participant.find().populate('event', 'title');
    const formationStudents = await FormationRegistration.find().populate('formation', 'title');

    let csvContent = 'Type,Nom,Email,Telephone,Intitule,Code,Statut Paiement,Date\n';

    eventParticipants.forEach(p => {
      const line = [
        'Événement',
        `"${p.name || ''}"`,
        `"${p.email || ''}"`,
        `"${p.phone || ''}"`,
        `"${p.event?.title || ''}"`,
        `"${p.confirmationCode || ''}"`,
        'Confirmé',
        `"${new Date(p.createdAt).toLocaleDateString('fr-FR')}"`,
      ].join(',');
      csvContent += line + '\n';
    });

    formationStudents.forEach(s => {
      const line = [
        'Formation',
        `"${s.name || ''}"`,
        `"${s.email || ''}"`,
        `"${s.phone || ''}"`,
        `"${s.formation?.title || ''}"`,
        `"${s.registrationCode || ''}"`,
        `"${s.paymentStatus || 'pending'}"`,
        `"${new Date(s.createdAt).toLocaleDateString('fr-FR')}"`,
      ].join(',');
      csvContent += line + '\n';
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=Participants_IHN.csv');
    res.status(200).send(csvContent);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboardStats,
  exportParticipantsCSV,
};
