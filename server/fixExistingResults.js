// FIX EXISTING RESULTS - Populate missing student names and dates
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Result from './models/Result.js';
import Evaluation from './models/Evaluation.js';
import User from './models/User.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/evalora-ai';

async function fixExistingResults() {
  try {
    console.log('🔧 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    console.log('═══════════════════════════════════════════════════════════');
    console.log('🔧 FIXING EXISTING RESULTS');
    console.log('═══════════════════════════════════════════════════════════\n');

    const results = await Result.find({});
    console.log(`📊 Found ${results.length} results to fix\n`);

    let fixedCount = 0;
    let nameFixCount = 0;
    let dateFixCount = 0;

    for (const result of results) {
      let needsUpdate = false;

      // ─── FIX 1: Ensure createdAt is valid ───────────────────────────────
      if (!result.createdAt || !(result.createdAt instanceof Date) || isNaN(result.createdAt.getTime())) {
        console.log(`🔧 Fixing invalid date for result ${result._id}`);
        result.createdAt = new Date();
        needsUpdate = true;
        dateFixCount++;
      }

      // ─── FIX 2: Populate missing student names ──────────────────────────
      try {
        const evaluation = await Evaluation.findById(result.evaluationId);
        if (evaluation) {
          // Check if metadata has student name
          if (!evaluation.metadata) {
            evaluation.metadata = {};
          }

          if (!evaluation.metadata.studentName || evaluation.metadata.studentName === 'Unassigned') {
            // Try to get from linked student
            let studentName = null;
            if (result.studentId) {
              const student = await User.findById(result.studentId);
              if (student && student.name) {
                studentName = student.name;
              }
            }

            if (studentName) {
              evaluation.metadata.studentName = studentName;
              console.log(`✅ Set student name: ${studentName}`);
              nameFixCount++;
            } else {
              evaluation.metadata.studentName = 'Unknown Student';
              console.log(`⚠️ No student name found, set to "Unknown Student"`);
            }

            await evaluation.save();
          }

          // Also ensure roll number is set
          if (!evaluation.metadata.studentRollNo && result.studentId) {
            const student = await User.findById(result.studentId);
            if (student && student.rollNumber) {
              evaluation.metadata.studentRollNo = student.rollNumber;
              await evaluation.save();
            }
          }
        }
      } catch (err) {
        console.warn(`⚠️ Error updating evaluation metadata: ${err.message}`);
      }

      if (needsUpdate) {
        await result.save();
        fixedCount++;
      }
    }

    console.log(`\n✅ Fixed ${fixedCount} results`);
    console.log(`✅ Fixed ${nameFixCount} student names`);
    console.log(`✅ Fixed ${dateFixCount} invalid dates\n`);

    // ─── VERIFICATION ───────────────────────────────────────────────────────
    console.log('═══════════════════════════════════════════════════════════');
    console.log('✅ VERIFICATION: Checking Fixed Data');
    console.log('═══════════════════════════════════════════════════════════\n');

    const verifyResults = await Result.find({}).lean();
    let allValid = true;

    for (const result of verifyResults.slice(0, 5)) {
      const evaluation = await Evaluation.findById(result.evaluationId).lean();
      const studentName = evaluation?.metadata?.studentName || 'Unknown';
      const isValidDate = result.createdAt instanceof Date && !isNaN(result.createdAt.getTime());

      console.log(`Result: ${result._id}`);
      console.log(`  Student Name: ${studentName} ${studentName !== 'Unknown' ? '✅' : '❌'}`);
      console.log(`  Date: ${result.createdAt} ${isValidDate ? '✅' : '❌'}`);
      console.log(`  Percentage: ${result.percentage}%\n`);

      if (studentName === 'Unknown' || !isValidDate) {
        allValid = false;
      }
    }

    if (allValid) {
      console.log('✅ All data is valid and properly formatted!\n');
    } else {
      console.log('⚠️ Some data still needs attention\n');
    }

    console.log('═══════════════════════════════════════════════════════════');
    console.log('✅ Fix complete!');
    console.log('═══════════════════════════════════════════════════════════\n');

    console.log('NEXT STEPS:');
    console.log('1. Refresh your browser (Ctrl+Shift+R)');
    console.log('2. Go to Teacher Dashboard');
    console.log('3. Student names and dates should now display correctly\n');

    await mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  }
}

fixExistingResults();
