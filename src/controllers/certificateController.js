const Certificate = require('../models/Certificate');
const FormationRegistration = require('../models/FormationRegistration');
const { createCertificatePDF } = require('../utils/pdfGenerator');

// @desc    Generate / Issue Certificate for completed student (Admin)
// @route   POST /api/certificates/generate/:registrationId
// @access  Private/Admin
const generateCertificate = async (req, res) => {
  try {
    const registration = await FormationRegistration.findById(req.params.registrationId).populate('formation');
    if (!registration) {
      return res.status(404).json({ message: 'Inscription non trouvée' });
    }

    if (!registration.completed) {
      return res.status(400).json({ message: 'La formation n\'est pas marquée comme terminée pour cet étudiant' });
    }

    // Check existing
    let certificate = await Certificate.findOne({ registration: registration._id });
    if (!certificate) {
      const certificateNumber = 'IHN-CERT-' + Math.floor(100000 + Math.random() * 900000);
      certificate = await Certificate.create({
        certificateNumber,
        studentName: registration.name,
        formationTitle: registration.formation.title,
        registration: registration._id,
        issueDate: new Date(),
      });

      registration.certificateId = certificate._id;
      await registration.save();
    }

    res.status(201).json({
      message: 'Attestation générée avec succès',
      certificate,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Download PDF Certificate
// @route   GET /api/certificates/download/:certificateNumber
// @access  Public
const downloadCertificate = async (req, res) => {
  try {
    const certificate = await Certificate.findOne({ certificateNumber: req.params.certificateNumber });
    if (!certificate) {
      return res.status(404).json({ message: 'Attestation non trouvée' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=Attestation_IHN_${certificate.certificateNumber}.pdf`
    );

    createCertificatePDF(
      {
        studentName: certificate.studentName,
        formationTitle: certificate.formationTitle,
        certificateNumber: certificate.certificateNumber,
        issueDate: certificate.issueDate,
      },
      res
    );
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify certificate authenticity
// @route   GET /api/certificates/verify/:certificateNumber
// @access  Public
const verifyCertificate = async (req, res) => {
  try {
    const certRef = req.params.certificateNumber.trim();
    // Search by certificate number or registration code
    let certificate = await Certificate.findOne({ certificateNumber: certRef });

    if (!certificate) {
      const reg = await FormationRegistration.findOne({ registrationCode: certRef }).populate('formation');
      if (reg && reg.completed) {
        let cert = await Certificate.findOne({ registration: reg._id });
        if (!cert) {
          const certificateNumber = 'IHN-CERT-' + Math.floor(100000 + Math.random() * 900000);
          cert = await Certificate.create({
            certificateNumber,
            studentName: reg.name,
            formationTitle: reg.formation.title,
            registration: reg._id,
          });
        }
        certificate = cert;
      }
    }

    if (!certificate) {
      return res.status(404).json({
        valid: false,
        message: 'Attestation ou code d\'inscription invalide / formation non terminée.',
      });
    }

    res.json({
      valid: true,
      certificate,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  generateCertificate,
  downloadCertificate,
  verifyCertificate,
};
