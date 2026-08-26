const mongoose = require('mongoose');

const formationRegistrationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Student email is required'],
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
    },
    formation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Formation',
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed'],
      default: 'pending',
    },
    completed: {
      type: Boolean,
      default: false,
    },
    completionDate: {
      type: Date,
    },
    certificateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Certificate',
    },
    registrationCode: {
      type: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('FormationRegistration', formationRegistrationSchema);
