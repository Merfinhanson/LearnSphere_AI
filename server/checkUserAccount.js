// CHECK USER ACCOUNT IN DATABASE
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/evalora-ai';

async function checkUserAccount() {
  try {
    console.log('🔧 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    console.log('═══════════════════════════════════════════════════════════');
    console.log('🔍 CHECKING USER ACCOUNTS');
    console.log('═══════════════════════════════════════════════════════════\n');

    // Check for your account
    const emails = [
      'azim@gmail.com',
      'fmerfinhanson@gmail.com',
      'teacher@example.com',
      'student@example.com',
      'merfin22@student.com'
    ];

    for (const email of emails) {
      const user = await User.findOne({ email }).select('+password');
      if (user) {
        console.log(`✅ Found: ${email}`);
        console.log(`   Role: ${user.role}`);
        console.log(`   Name: ${user.name}`);
        console.log(`   Password Hash: ${user.password.substring(0, 20)}...`);
      } else {
        console.log(`❌ Not found: ${email}`);
      }
    }

    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('📊 ALL USERS IN DATABASE');
    console.log('═══════════════════════════════════════════════════════════\n');

    const allUsers = await User.find({}).select('+password');
    console.log(`Total users: ${allUsers.length}\n`);

    for (const user of allUsers) {
      console.log(`Email: ${user.email}`);
      console.log(`  Role: ${user.role}`);
      console.log(`  Name: ${user.name}`);
      console.log(`  Created: ${user.createdAt}`);
      console.log();
    }

    await mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

checkUserAccount();
