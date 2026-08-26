const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    registration: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: 'registrationModel',
    },
    registrationModel: {
      type: String,
      enum: ['Participant', 'FormationRegistration'],
      default: 'FormationRegistration',
    },
    provider: {
      type: String,
      enum: ['MTN', 'MOOV', 'CELTIS'],
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    transactionRef: {
      type: String,
      required: true,
      unique: true,
    },
    status: {
      type: String,
      enum: ['pending', 'successful', 'failed'],
      default: 'successful',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Payment', paymentSchema);
