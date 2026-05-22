import mongoose from 'mongoose';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Models
import User from './models/User.js';
import Evaluation from './models/Evaluation.js';
import Result from './models/Result.js';
import PlagiarismReport from './models/PlagiarismReport.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function clearAllData() {
  try {
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/evalora-ai');
    console.log('✅ Connected to MongoDB');

    // Clear all collections
    console.log('\n🗑️  Clearing database collections...');
    
    const userCount = await User.deleteMany({});
    console.log(`✅ Deleted ${userCount.deletedCount} users`);
    
    const evaluationCount = await Evaluation.deleteMany({});
    console.log(`✅ Deleted ${evaluationCount.deletedCount} evaluations`);
    
    const resultCount = await Result.deleteMany({});
    console.log(`✅ Deleted ${resultCount.deletedCount} results`);
    
    const plagiarismCount = await PlagiarismReport.deleteMany({});
    console.log(`✅ Deleted ${plagiarismCount.deletedCount} plagiarism reports`);

    // Drop all indexes to reset schema
    console.log('\n🔄 Dropping all indexes...');
    try {
      await User.collection.dropIndexes();
      await Evaluation.collection.dropIndexes();
      await Result.collection.dropIndexes();
      await PlagiarismReport.collection.dropIndexes();
      console.log('✅ All indexes dropped');
    } catch (err) {
      console.log('⚠️  Some indexes may not exist:', err.message);
    }

    // Clear uploads folder
    console.log('\n🗑️  Clearing uploads folder...');
    const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, 'uploads');
    
    if (fs.existsSync(uploadDir)) {
      const files = fs.readdirSync(uploadDir);
      let deletedCount = 0;
      
      for (const file of files) {
        const filePath = path.join(uploadDir, file);
        const stat = fs.statSync(filePath);
        
        if (stat.isFile()) {
          fs.unlinkSync(filePath);
          deletedCount++;
        }
      }
      
      console.log(`✅ Deleted ${deletedCount} files from uploads folder`);
    } else {
      console.log('⚠️  Uploads folder does not exist');
    }

    // Clear student credentials storage
    console.log('\n🗑️  Clearing student credentials...');
    try {
      const credentialsFile = path.join(__dirname, 'storage', 'studentCredentials.js');
      if (fs.existsSync(credentialsFile)) {
        console.log('✅ Student credentials will be reset on next server start');
      }
    } catch (err) {
      console.log('⚠️  Could not clear credentials:', err.message);
    }

    console.log('\n✅ All data cleared successfully!');
    console.log('💡 Tip: Restart the server to ensure all caches are cleared');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error clearing data:', error);
    process.exit(1);
  }
}

clearAllData();
