// SIMPLE PLAGIARISM TEST - Without pdf-parse module loading issues
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Evaluation from './models/Evaluation.js';
import Result from './models/Result.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/evalora-ai';

async function testPlagiarismSimple() {
  try {
    console.log('🔧 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    console.log('═══════════════════════════════════════════════════════════');
    console.log('🧪 TESTING PLAGIARISM DETECTION SETUP');
    console.log('═══════════════════════════════════════════════════════════\n');

    // Find evaluations with multiple submissions
    const evaluationGroups = {};
    const allEvaluations = await Evaluation.find({}).lean();

    for (const evaluation of allEvaluations) {
      const evalId = evaluation._id.toString();
      if (!evaluationGroups[evalId]) {
        evaluationGroups[evalId] = [];
      }
      evaluationGroups[evalId].push(evaluation);
    }

    const multipleSubmissions = Object.entries(evaluationGroups).filter(
      ([_, group]) => group.length > 1
    );

    console.log(`📊 Total evaluations: ${allEvaluations.length}`);
    console.log(`📊 Evaluations with multiple submissions: ${multipleSubmissions.length}\n`);

    if (multipleSubmissions.length === 0) {
      console.log('⚠️ No multiple submissions found');
      console.log('\nTo test plagiarism detection:');
      console.log('1. Upload the same answer sheet twice');
      console.log('2. Make sure both are for the same exam\n');
      
      // Show recent uploads
      console.log('Recent uploads:');
      const recentEvals = allEvaluations.slice(-5);
      for (const item of recentEvals) {
        console.log(`  - ${item.metadata?.studentName || 'Unknown'}: ${item.subject}`);
        console.log(`    Answer: ${item.answerSheetPath}`);
      }
      
      await mongoose.connection.close();
      process.exit(0);
    }

    // Test with first exam that has multiple submissions
    const [testEvalId, testEvaluations] = multipleSubmissions[0];
    console.log(`🧪 Testing with evaluation: ${testEvalId}`);
    console.log(`📝 Submissions: ${testEvaluations.length}\n`);

    for (const evaluation of testEvaluations) {
      console.log(`  - ${evaluation.metadata?.studentName || 'Unknown'}`);
      console.log(`    Answer Sheet: ${evaluation.answerSheetPath}`);
      console.log(`    Subject: ${evaluation.subject}\n`);
    }

    console.log('═══════════════════════════════════════════════════════════');
    console.log('✅ Setup verified!');
    console.log('═══════════════════════════════════════════════════════════\n');

    console.log('To run plagiarism analysis:');
    console.log(`POST /api/plagiarism/analyze`);
    console.log(`Body: { "examId": "${testEvalId}" }\n`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  }
}

testPlagiarismSimple();
