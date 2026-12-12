import bcrypt from 'bcryptjs';
import 'dotenv/config';
import mongoose from 'mongoose';
import validator from 'validator';
import { connectDB } from '../config/db.js';
import Admin from '../models/Admin.js';

async function createAdmin() {
  const email = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = String(process.env.ADMIN_INITIAL_PASSWORD || '');
  const forceReset = process.argv.includes('--reset');

  if (!validator.isEmail(email)) {
    throw new Error('ADMIN_EMAIL in backend/.env must be a valid email address.');
  }

  if (password.length < 8) {
    throw new Error('ADMIN_INITIAL_PASSWORD in backend/.env must be at least 8 characters.');
  }

  await connectDB();

  const existing = await Admin.findOne({ email });
  if (existing && !forceReset) {
    console.log(`[Seed] Admin already exists for ${email}. Pass --reset to update password.`);
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  if (existing && forceReset) {
    existing.passwordHash = passwordHash;
    await existing.save();
    console.log(`[Seed] Admin password updated for ${email}.`);
  } else {
    await Admin.create({
      email,
      passwordHash,
      role: 'admin',
    });
    console.log(`[Seed] Admin account created for ${email}.`);
  }
}

createAdmin()
  .catch((err) => {
    console.error('[Seed Error]', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
