// COMPREHENSIVE DIAGNOSTIC AND FIX SCRIPT
// Addresses: Student names, dates, and plagiarism detection issues
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Result from './models/Result.js';
import Evaluation from './models/Evaluation.js';
import User from './models/User.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/evalora-ai';

async function runDiagnostics() {
  try {
    console.log('🔧 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    // ─── DIAGNOSTIC 1: Check Student Names ───────────────────────────────────
    console.log('═══════════════════════════════════════════════════════════');
    console.log('📋 DIAGNOSTIC 1: Student Names in Database');
    console.log('═══════════════════════════════════════════════════════════\n');

    const results = await Result.find({}).lean();
    console.log(`📊 Total results in database: ${results.length}\n`);

    let unknownCount = 0;
    let validNameCount = 0;
    const sampleResults = [];

    for (const result of results.slice(0, 5)) {
      const evaluation = await Evaluation.findById(result.evaluationId).lean();
      const studentName = evaluation?.metadata?.studentName || 'Unknown';
      
      console.log(`Result ID: ${result._id}`);
      console.log(`  Evaluation ID: ${result.evaluationId}`);
      console.log(`  Metadata Student Name: ${studentName}`);
      console.log(`  Student ID: ${result.studentId}`);
      console.log(`  Created At: ${result.createdAt}`);
      console.log(`  Marks: ${result.obtainedMarks}/${result.totalMarks} (${result.percentage}%)\n`);

      if (studentName === 'Unknown' || !studentName.trim()) {
        unknownCount++;
      } else {
        validNameCount++;
      }

      sampleResults.push({ result, evaluation, studentName });
    }

    console.log(`Summary: ${validNameCount} with valid names, ${unknownCount} with "Unknown"\n`);

    // ─── DIAGNOSTIC 2: Check Dates ───────────────────────────────────────────
    console.log('═══════════════════════════════════════════════════════════');
    console.log('📅 DIAGNOSTIC 2: Date Fields');
    console.log('═══════════════════════════════════════════════════════════\n');

    for (const { result } of sampleResults) {
      const createdAt = result.createdAt;
      const isValidDate = createdAt instanceof Date && !isNaN(createdAt.getTime());
      
      console.log(`Result ID: ${result._id}`);
      console.log(`  createdAt: ${createdAt}`);
      console.log(`  Type: ${typeof createdAt}`);
      console.log(`  Valid Date: ${isValidDate}`);
      console.log(`  Formatted: ${isValidDate ? createdAt.toLocaleString() : 'INVALID'}\n`);
    }

    // ─── DIAGNOSTIC 3: Check Plagiarism Data ─────────────────────────────────
    console.log('═══════════════════════════════════════════════════════════');
    console.log('🔍 DIAGNOSTIC 3: Plagiarism Detection Data');
    console.log('═══════════════════════════════════════════════════════════\n');

    // Check if we have multiple results for same evaluation
    const evaluationGroups = {};
    for (const result of results) {
      const evalId = result.evaluationId.toString();
      if (!evaluationGroups[evalId]) {
        evaluationGroups[evalId] = [];
      }
      evaluationGroups[evalId].push(result);
    }

    const multipleSubmissions = Object.entries(evaluationGroups).filter(([_, group]) => group.length > 1);
    console.log(`📊 Evaluations with multiple submissions: ${multipleSubmissions.length}`);
    
    if (multipleSubmissions.length > 0) {
      console.log('\nSample multiple submissions:');
      for (const [evalId, group] of multipleSubmissions.slice(0, 3)) {
        console.log(`\n  Evaluation: ${evalId}`);
        console.log(`  Submissions: ${group.length}`);
        for (const result of group) {
          console.log(`    - Result ${result._id}: ${result.obtainedMarks}/${result.totalMarks}`);
        }
      }
    }

    // Check question-wise data
    console.log('\n\nQuestion-wise data sample:');
    for (const result of results.slice(0, 2)) {
      console.log(`\nResult ${result._id}:`);
      if (result.questionWiseData && result.questionWiseData.length > 0) {
        for (const q of result.questionWiseData.slice(0, 2)) {
          console.log(`  Q${q.questionNumber}: "${q.questionText?.substring(0, 50)}..." (${q.marks}/${q.totalMarks})`);
        }
      } else {
        console.log('  ⚠️ No question-wise data');
      }
    }

    // ─── FIXES ───────────────────────────────────────────────────────────────
    console.log('\n\n═══════════════════════════════════════════════════════════');
    console.log('🔧 APPLYING FIXES');
    console.log('═══════════════════════════════════════════════════════════\n');

    let fixedCount = 0;

    for (const result of results) {
      let needsUpdate = false;

      // FIX 1: Ensure createdAt is a valid date
      if (!result.createdAt || !(result.createdAt instanceof Date) || isNaN(result.createdAt.getTime())) {
        console.log(`🔧 Fixing date for result ${result._id}`);
        result.createdAt = new Date();
        needsUpdate = true;
      }

      // FIX 2: Ensure percentage is valid
      if (result.percentage === null || result.percentage === undefined || isNaN(result.percentage)) {
        const correctPercentage = Math.round((result.obtainedMarks / result.totalMarks) * 100);
        console.log(`🔧 Fixing percentage for result ${result._id}: ${result.percentage} → ${correctPercentage}%`);
        result.percentage = correctPercentage;
        needsUpdate = true;
      }

      if (needsUpdate) {
        await result.save();
        fixedCount++;
      }
    }

    console.log(`✅ Fixed ${fixedCount} results\n`);

    // ─── PLAGIARISM ANALYSIS SETUP ───────────────────────────────────────────
    console.log('═══════════════════════════════════════════════════════════');
    console.log('🔍 PLAGIARISM ANALYSIS SETUP');
    console.log('═══════════════════════════════════════════════════════════\n');

    console.log('To enable plagiarism detection:');
    console.log('1. Ensure multiple students have submitted answers for same exam');
    console.log('2. Call POST /api/plagiarism/analyze with examId');
    console.log('3. System will cross-verify all answers\n');

    // Check if we have test data
    if (multipleSubmissions.length > 0) {
      const [testEvalId] = multipleSubmissions[0];
      console.log(`✅ Test data available: Evaluation ${testEvalId} has multiple submissions`);
      console.log(`   Try: POST /api/plagiarism/analyze with examId: "${testEvalId}"\n`);
    } else {
      console.log('⚠️ No multiple submissions found. Upload same answer sheet twice to test plagiarism.\n');
    }

    console.log('═══════════════════════════════════════════════════════════');
    console.log('✅ Diagnostics and fixes complete!');
    console.log('═══════════════════════════════════════════════════════════\n');

    await mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  }
}

runDiagnostics();
