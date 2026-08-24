const Notification = require('../models/Notification');
const Participant = require('../models/Participant');
const FormationRegistration = require('../models/FormationRegistration');
const Subscriber = require('../models/Subscriber');
const { sendEmail } = require('../utils/mailer');

// @desc    Subscribe user email to newsletter
// @route   POST /api/notifications/subscribe
// @access  Public
const subscribeNewsletter = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Adresse e-mail requise' });
    }

    const existing = await Subscriber.findOne({ email });
    if (existing) {
      return res.status(200).json({ message: 'Vous êtes déjà inscrit à la newsletter IHN !' });
    }

    await Subscriber.create({ email });
    res.status(201).json({ message: 'Inscription à la newsletter réussie ! Merci de votre confiance.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Send bulk email broadcast to participants & subscribers
// @route   POST /api/notifications/send-bulk
// @access  Private/Admin
const sendBulkNotification = async (req, res) => {
  try {
    const { subject, message, targetAudience } = req.body;

    if (!subject || !message) {
      return res.status(400).json({ message: 'Sujet et message requis' });
    }

    let emails = [];

    if (targetAudience === 'events' || targetAudience === 'all') {
      const evtParticipants = await Participant.find().select('email');
      emails.push(...evtParticipants.map(p => p.email));
    }

    if (targetAudience === 'formations' || targetAudience === 'all') {
      const frmStudents = await FormationRegistration.find().select('email');
      emails.push(...frmStudents.map(s => s.email));
    }

    if (targetAudience === 'all') {
      const subscribers = await Subscriber.find().select('email');
      emails.push(...subscribers.map(s => s.email));
    }

    // Unique emails list
    const uniqueEmails = [...new Set(emails.filter(Boolean))];

    // Trigger Nodemailer simulation
    await sendEmail({
      to: uniqueEmails.length > 0 ? uniqueEmails.join(',') : 'contact@ihn-culture.bj',
      subject: `[IHN Centre Culturel] ${subject}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #1a241e; background-color: #f8faf8;">
          <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; padding: 24px; border: 1px solid #e5e7eb;">
            <div style="text-align: center; border-bottom: 2px solid #008C2A; padding-bottom: 16px; margin-bottom: 20px;">
              <h2 style="color: #008C2A; margin: 0;">Centre Culturel IHN</h2>
              <p style="font-size: 12px; color: #80C41C; margin: 4px 0 0 0;">Annonce Officielle</p>
            </div>
            <h3 style="color: #111827;">${subject}</h3>
            <div style="font-size: 14px; line-height: 1.6; color: #374151; white-space: pre-line;">
              ${message}
            </div>
            <div style="margin-top: 30px; pt-16px; border-top: 1px solid #e5e7eb; font-size: 11px; color: #6b7280; text-align: center;">
              © ${new Date().getFullYear()} Centre Culturel IHN - Cotonou / Porto-Novo, Bénin
            </div>
          </div>
        </div>
      `,
    });

    const notificationLog = await Notification.create({
      subject,
      message,
      targetAudience: targetAudience || 'all',
      recipientsCount: uniqueEmails.length || 1,
      sentBy: req.user?._id,
    });

    res.status(201).json({
      message: `E-mail diffusé avec succès à ${uniqueEmails.length || 1} destinataire(s).`,
      notificationLog,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get notification logs
// @route   GET /api/notifications/logs
// @access  Private/Admin
const getNotificationLogs = async (req, res) => {
  try {
    const logs = await Notification.find().sort({ createdAt: -1 });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { subscribeNewsletter, sendBulkNotification, getNotificationLogs };
