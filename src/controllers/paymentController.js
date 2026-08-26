const Payment = require('../models/Payment');
const FormationRegistration = require('../models/FormationRegistration');

// @desc    Initiate Mobile Money payment (MTN / MOOV Bénin)
// @route   POST /api/payments/initiate
// @access  Public
const initiatePayment = async (req, res) => {
  try {
    const { provider, phone, amount, registrationId, registrationType } = req.body;

    if (!provider || !phone || !amount) {
      return res.status(400).json({ message: 'Opérateur, téléphone et montant requis' });
    }

    const prefix = provider === 'MTN' ? 'MOMO-BJ-' : 'MOOV-BJ-';
    const transactionRef = prefix + Math.floor(10000000 + Math.random() * 90000000);

    const payment = await Payment.create({
      provider,
      phone,
      amount: Number(amount),
      registration: registrationId || null,
      registrationModel: registrationType || 'FormationRegistration',
      transactionRef,
      status: 'successful', // Instant simulation success
    });

    // Automatically update formation registration payment status if linked
    if (registrationId) {
      const reg = await FormationRegistration.findById(registrationId);
      if (reg) {
        reg.paymentStatus = 'paid';
        await reg.save();
      }
    }

    res.status(201).json({
      message: `Paiement ${provider} exécuté avec succès. Référence : ${transactionRef}`,
      payment,
      ussdPromptSent: true,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify Mobile Money payment
// @route   POST /api/payments/verify
// @access  Public
const verifyPayment = async (req, res) => {
  try {
    const { transactionRef } = req.body;
    const payment = await Payment.findOne({ transactionRef });

    if (!payment) {
      return res.status(404).json({ message: 'Transaction non trouvée' });
    }

    res.json({
      verified: true,
      status: payment.status,
      payment,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get payment logs (Admin)
// @route   GET /api/payments/history
// @access  Private/Admin
const getPaymentHistory = async (req, res) => {
  try {
    const payments = await Payment.find().sort({ createdAt: -1 });

    const totalRevenue = payments.reduce((acc, p) => acc + (p.status === 'successful' ? p.amount : 0), 0);
    const mtnCount = payments.filter(p => p.provider === 'MTN').length;
    const moovCount = payments.filter(p => p.provider === 'MOOV').length;

    res.json({
      payments,
      stats: {
        totalRevenue,
        mtnCount,
        moovCount,
        totalCount: payments.length,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  initiatePayment,
  verifyPayment,
  getPaymentHistory,
};
