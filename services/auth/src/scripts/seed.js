require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

async function seed() {
  const { MONGO_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!MONGO_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error('MONGO_URI, ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env');
  }
  if (ADMIN_PASSWORD.length < 8) {
    throw new Error('ADMIN_PASSWORD must have at least 8 characters');
  }

  await mongoose.connect(MONGO_URI);

  const email = ADMIN_EMAIL.toLowerCase().trim();
  const existing = await User.findOne({ email });
  if (existing) {
    console.log(`Admin already exists (${email}) - nothing to do`);
    return;
  }

  const admin = await User.create({
    name: ADMIN_NAME || 'Admin',
    email,
    password: ADMIN_PASSWORD,   // haché par le hook pre('save') du modèle
    role: 'admin',
  });

  // Sécurité : on vérifie que le mot de passe n'est PAS en clair
  const saved = await User.findById(admin._id).select('+password');
  if (!saved.password.startsWith('$2')) {
    await User.deleteOne({ _id: admin._id });
    throw new Error('Password was not hashed: add the pre-save hook in models/User.js');
  }
  console.log(`Admin created (${email})`);
}

seed()
  .catch((err) => { console.error('Seed failed:', err.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
