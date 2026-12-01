// Creates the admin account, or resets its password, from the values in .env.
// No other data is changed.   Run with:  npm run admin:reset
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

async function resetAdmin() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  if (!email || password.length < 8) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters) in .env');
  }

  await connectDB();
  const admin = (await User.findOne({ email })) || new User({ name: 'Hotel Administrator', email, phone: '9000000001' });
  admin.password = password; // hashed by the model before saving
  admin.role = 'admin';
  admin.isActive = true;
  await admin.save();
  console.log(`Admin ready. Email: ${email}  Password length: ${password.length} characters`);
}

resetAdmin()
  .catch((err) => {
    console.error('Failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
