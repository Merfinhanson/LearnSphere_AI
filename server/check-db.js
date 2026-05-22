// Check what's in the database

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Evaluation from './models/Evaluation.js';
import Result from './models/Result.js';

dotenv.config();

const checkDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/evalora-ai');
    console.log('✅ Connected to MongoDB');
    
    const evaluations = await Evaluation.find({}).sort({ createdAt: -1 });
    const results = await Result.find({}).sort({ createdAt: -1 });
    
    console.log(`\n📋 Evaluations in database: ${evaluations.length}`);
    evaluations.forEach((evaluation, i) => {
      console.log(`  ${i+1}. ID: ${evaluation._id}`);
      console.log(`     Subject: ${evaluation.subject}`);
      console.log(`     Status: ${evaluation.status}`);
      console.log(`     Student: ${evaluation.metadata?.studentName || 'Unknown'}`);
      console.log(`     Created: ${evaluation.createdAt}`);
      console.log('');
    });
    
    console.log(`📊 Results in database: ${results.length}`);
    results.forEach((result, i) => {
      console.log(`  ${i+1}. ID: ${result._id}`);
      console.log(`     Marks: ${result.obtainedMarks}/${result.totalMarks} (${result.percentage}%)`);
      console.log(`     Subject: ${result.subject}`);
      console.log(`     Questions: ${result.questionWiseData?.length || 0}`);
      console.log(`     Created: ${result.createdAt}`);
      console.log('');
    });
    
  } catch (error) {
    console.error('❌ Database check failed:', error.message);
  } finally {
    await mongoose.disconnect();
  }
};

checkDatabase();