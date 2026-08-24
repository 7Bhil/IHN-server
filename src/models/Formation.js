const mongoose = require('mongoose');

const formationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Formation title is required'],
      trim: true,
    },
    program: {
      type: String,
      required: [true, 'Program syllabus is required'],
    },
    duration: {
      type: String,
      required: [true, 'Duration is required (e.g. 4 semaines, 2 mois)'],
    },
    price: {
      type: Number,
      required: [true, 'Price in FCFA is required'],
      default: 0,
    },
    instructor: {
      type: String,
      default: 'Formateur Certifié IHN',
    },
    image: {
      type: String,
      default: '/uploads/default-formation.jpg',
    },
    category: {
      type: String,
      default: 'Art & Musique',
    },
    enrolledCount: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Formation', formationSchema);
