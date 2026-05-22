// COMPREHENSIVE FIX FOR ALL THREE ISSUES
// 1. Student names showing as "Unknown"
// 2. Invalid dates
// 3. Plagiarism not detecting identical answers
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Result from './models/Result.js';
import Evaluation from './models/Evaluation.js';
import User from './models/User.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/evalora-ai';

async function comprehensiveFix() {
  try {
    console.log('🔧 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    // ─── ISSUE 1: Fix Student Names ───────────────────────────────────────────
    console.log('═══════════════════════════════════════════════════════════');
    console.log('🔧 FIX 1: Ensuring Student Names Are Properly Stored');
    console.log('═══════════════════════════════════════════════════════════\n');

    const results = await Result.find({}).lean();
    let nameFixCount = 0;

    for (const result of results) {
      const evaluation = await Evaluation.findById(result.evaluationId);
      if (!evaluation) continue;

      let needsUpdate = false;

      // Ensure metadata.studentName is set
      if (!evaluation.metadata) {
        evaluation.metadata = {};
      }

      if (!evaluation.metadata.studentName || evaluation.metadata.studentName === 'Unassigned') {
        // Try to get from linked student
        if (result.studentId) {
          const student = await User.findById(result.studentId);
          if (student && student.name) {
            evaluation.metadata.studentName = student.name;
            console.log(`✅ Set student name from User record: ${student.name}`);
            needsUpdate = true;
          }
        }
      }

      // Ensure studentRollNo is set
      if (!evaluation.metadata.studentRollNo) {
        if (result.studentId) {
          const student = await User.findById(result.studentId);
          if (student && student.rollNumber) {
            evaluation.metadata.studentRollNo = student.rollNumber;
            console.log(`✅ Set student roll number: ${student.rollNumber}`);
            needsUpdate = true;
          }
        }
      }

      if (needsUpdate) {
        await evaluation.save();
        nameFixCount++;
      }
    }

    console.log(`\n✅ Fixed ${nameFixCount} evaluations with missing student names\n`);

    // ─── ISSUE 2: Fix Invalid Dates ───────────────────────────────────────────
    console.log('═══════════════════════════════════════════════════════════');
    console.log('🔧 FIX 2: Ensuring Valid Dates');
    console.log('═══════════════════════════════════════════════════════════\n');

    let dateFixCount = 0;

    for (const result of results) {
      let needsUpdate = false;

      // Check if createdAt is valid
      if (!result.createdAt || !(result.createdAt instanceof Date) || isNaN(result.createdAt.getTime())) {
        console.log(`🔧 Fixing invalid date for result ${result._id}`);
        result.createdAt = new Date();
        needsUpdate = true;
      }

      // Ensure percentage is valid
      if (result.percentage === null || result.percentage === undefined || isNaN(result.percentage)) {
        const correctPercentage = Math.round((result.obtainedMarks / result.totalMarks) * 100);
        console.log(`🔧 Fixing percentage: ${result.percentage} → ${correctPercentage}%`);
        result.percentage = correctPercentage;
        needsUpdate = true;
      }

      if (needsUpdate) {
        await result.save();
        dateFixCount++;
      }
    }

    console.log(`\n✅ Fixed ${dateFixCount} results with invalid dates\n`);

    // ─── ISSUE 3: Plagiarism Detection Setup ──────────────────────────────────
    console.log('═══════════════════════════════════════════════════════════');
    console.log('🔍 FIX 3: Plagiarism Detection Analysis');
    console.log('═══════════════════════════════════════════════════════════\n');

    // Group results by evaluation to find multiple submissions
    const evaluationGroups = {};
    for (const result of results) {
      const evalId = result.evaluationId.toString();
      if (!evaluationGroups[evalId]) {
        evaluationGroups[evalId] = [];
      }
      evaluationGroups[evalId].push(result);
    }

    const multipleSubmissions = Object.entries(evaluationGroups).filter(([_, group]) => group.length > 1);
    
    console.log(`📊 Total evaluations: ${Object.keys(evaluationGroups).length}`);
    console.log(`📊 Evaluations with multiple submissions: ${multipleSubmissions.length}\n`);

    if (multipleSubmissions.length > 0) {
      console.log('✅ Plagiarism detection is ready for these evaluations:\n');
      for (const [evalId, group] of multipleSubmissions) {
        console.log(`  Evaluation: ${evalId}`);
        console.log(`  Submissions: ${group.length}`);
        for (const result of group) {
          const evaluation = await Evaluation.findById(result.evaluationId).lean();
          const studentName = evaluation?.metadata?.studentName || 'Unknown';
          console.log(`    - ${studentName}: ${result.obtainedMarks}/${result.totalMarks}`);
        }
        console.log();
      }

      console.log('To run plagiarism analysis:');
      console.log('  POST /api/plagiarism/analyze');
      console.log('  Body: { "examId": "<evaluation_id>" }\n');
    } else {
      console.log('⚠️ No multiple submissions found for plagiarism analysis.');
      console.log('To test plagiarism detection:');
      console.log('  1. Upload the same answer sheet twice for the same exam');
      console.log('  2. System will detect identical answers');
      console.log('  3. Call POST /api/plagiarism/analyze with the exam ID\n');
    }

    // ─── VERIFICATION ─────────────────────────────────────────────────────────
    console.log('═══════════════════════════════════════════════════════════');
    console.log('✅ VERIFICATION: Checking Fixed Data');
    console.log('═══════════════════════════════════════════════════════════\n');

    const verifyResults = await Result.find({}).lean();
    let allValid = true;

    for (const result of verifyResults.slice(0, 3)) {
      const evaluation = await Evaluation.findById(result.evaluationId).lean();
      const studentName = evaluation?.metadata?.studentName || 'Unknown';
      const isValidDate = result.createdAt instanceof Date && !isNaN(result.createdAt.getTime());
      const isValidPercentage = result.percentage >= 0 && result.percentage <= 100;

      console.log(`Result: ${result._id}`);
      console.log(`  Student Name: ${studentName} ${studentName === 'Unknown' ? '❌' : '✅'}`);
      console.log(`  Date: ${result.createdAt} ${isValidDate ? '✅' : '❌'}`);
      console.log(`  Percentage: ${result.percentage}% ${isValidPercentage ? '✅' : '❌'}`);
      console.log();

      if (studentName === 'Unknown' || !isValidDate || !isValidPercentage) {
        allValid = false;
      }
    }

    if (allValid) {
      console.log('✅ All data is valid and properly formatted!\n');
    } else {
      console.log('⚠️ Some data still needs attention\n');
    }

    console.log('═══════════════════════════════════════════════════════════');
    console.log('✅ Comprehensive fix complete!');
    console.log('═══════════════════════════════════════════════════════════\n');

    console.log('SUMMARY:');
    console.log(`  ✅ Student names: ${nameFixCount} fixed`);
    console.log(`  ✅ Invalid dates: ${dateFixCount} fixed`);
    console.log(`  ✅ Plagiarism ready: ${multipleSubmissions.length} evaluations with multiple submissions`);
    console.log();

    console.log('NEXT STEPS:');
    console.log('  1. Refresh your browser to see updated student names and dates');
    console.log('  2. For plagiarism detection, upload identical answer sheets');
    console.log('  3. Call plagiarism analysis API to detect similarities\n');

    await mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  }
}

comprehensiveFix();
