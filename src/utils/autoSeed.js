const User = require('../models/User');
const Event = require('../models/Event');
const Formation = require('../models/Formation');

const autoSeed = async () => {
  try {
    // 1. Seed Admin
    const adminCount = await User.countDocuments({ role: 'admin' });
    if (adminCount === 0) {
      await User.create({
        name: 'Administrateur IHN',
        email: 'admin@ihn.bj',
        password: 'Admin@2026',
        role: 'admin',
      });
      console.log('Seeded initial admin account (admin@ihn.bj / Admin@2026)');
    }

    // 2. Seed Initial Events if empty
    const eventCount = await Event.countDocuments();
    if (eventCount === 0) {
      await Event.insertMany([
        {
          title: 'Festival des Arts & Rythmes Béninois',
          description: 'Une grande célébration de la musique traditionnelle et moderne, expos artisanales et spectacles de danse folklorique au cœur du Centre IHN.',
          date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
          location: 'Grande Scène IHN, Cotonou',
          capacity: 250,
          category: 'Musique & Danse',
          image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80',
        },
        {
          title: "Exposition d'Art Contemporain & Sculptures",
          description: 'Découvrez les œuvres inspirantes des artistes émergents béninois lors de ce vernissage exclusif.',
          date: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000),
          location: "Galerie d'Art IHN",
          capacity: 120,
          category: 'Exposition Art',
          image: 'https://images.unsplash.com/photo-1536924940846-227afb31e2a5?auto=format&fit=crop&w=800&q=80',
        },
        {
          title: 'Conférence : Le Patrimoine Culturel à l\'Ère du Numérique',
          description: 'Table ronde et débats avec des historiens, chercheurs et acteurs de l\'innovation culturelle.',
          date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
          location: 'Amphithéâtre IHN, Porto-Novo',
          capacity: 150,
          category: 'Conférence',
          image: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=800&q=80',
        },
      ]);
      console.log('Seeded initial database events with valid ObjectIds');
    }

    // 3. Seed Initial Formations if empty
    const formationCount = await Formation.countDocuments();
    if (formationCount === 0) {
      await Formation.insertMany([
        {
          title: 'Initiation à la Musique Traditionnelle & Percussions',
          program: 'Module 1: Histoire des rythmes traditionnels béninois (Gota, Tipenti, Zinli).\nModule 2: Pratique du Djembé et des gongs.\nModule 3: Composition en groupe et performance finale.',
          duration: '4 Semaines (16h de cours)',
          price: 35000,
          instructor: 'Maître Kossi Tossou',
          category: 'Musique & Rythmes',
          image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
        },
        {
          title: 'Techniques de Peinture & Arts Plastiques',
          program: 'Module 1: Théorie de la couleur et acrylique.\nModule 2: Techniques de peinture au couteau et textures.\nModule 3: Réalisation d\'un tableau personnel exposé au centre.',
          duration: '6 Semaines (24h de cours)',
          price: 45000,
          instructor: 'Artiste Sègbégnon Agbossou',
          category: 'Arts Plastiques',
          image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=800&q=80',
        },
        {
          title: 'Gestion de Projets Culturels & Événementiel',
          program: 'Module 1: Montage de dossier de financement culturel.\nModule 2: Communication et marketing d\'événement.\nModule 3: Logistique et suivi budgétaire.',
          duration: '8 Semaines (32h de cours)',
          price: 60000,
          instructor: 'Dr. Mireille Houndété',
          category: 'Management Culturel',
          image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
        },
      ]);
      console.log('Seeded initial database formations with valid ObjectIds');
    }
  } catch (error) {
    console.warn('AutoSeed warning:', error.message);
  }
};

module.exports = autoSeed;
