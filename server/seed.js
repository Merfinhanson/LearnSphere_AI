/**
 * Database Seed Script
 * Run: node seed.js
 * Seeds default teacher and student accounts into MongoDB.
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const SEED_USERS = [
  {
    _id: new mongoose.Types.ObjectId('507f1f77bcf86cd799439011'),
    email: 'teacher@example.com',
    password: 'password123',
    role: 'teacher',
    name: 'Azimullah',
  },
  {
    _id: new mongoose.Types.ObjectId('507f1f77bcf86cd799439012'),
    email: 'student@example.com',
    password: 'password123',
    role: 'student',
    name: 'Jane Student',
    rollNumber: 'STU001',
  },
  {
    _id: new mongoose.Types.ObjectId('507f1f77bcf86cd799439020'),
    email: 'merfin22@student.com',
    password: 'merfin22',
    role: 'student',
    name: 'Merfin',
    rollNumber: 'STU020',
  },
  {
    _id: new mongoose.Types.ObjectId('507f1f77bcf86cd799439013'),
    email: 'john.doe@learnsphere.ai',
    password: 'Demo@123456',
    role: 'student',
    name: 'John Doe',
    rollNumber: 'STU013',
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/learnsphere-ai');
    console.log('✅ Connected to MongoDB');

    let created = 0;
    let skipped = 0;

    for (const userData of SEED_USERS) {
      const exists = await User.findOne({ email: userData.email });
      if (exists) {
        console.log(`  ⏭  Skipped (already exists): ${userData.email}`);
        skipped++;
        continue;
      }
      const user = new User(userData);
      await user.save(); // password hashed by pre-save hook
      console.log(`  ✅ Created: ${userData.email} (${userData.role})`);
      created++;
    }

    console.log(`\nSeed complete — ${created} created, ${skipped} skipped.`);
    console.log('\nLogin credentials:');
    console.log('  Teacher : teacher@example.com  / password123');
    console.log('  Student : student@example.com  / password123');
    console.log('  Student : merfin22@student.com / merfin22');
    console.log('  Student : john.doe@learnsphere.ai  / Demo@123456');
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
};

seed();
