// TEST PLAGIARISM DETECTION WITH ACTUAL PDFs
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import plagiarismDetectorFixed from './services/plagiarismDetectorFixed.js';
import Evaluation from './models/Evaluation.js';
import Result from './models/Result.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/evalora-ai';

async function testPlagiarismDetection() {
  try {
    console.log('🔧 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    console.log('═══════════════════════════════════════════════════════════');
    console.log('🧪 TESTING PLAGIARISM DETECTION');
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
      console.log('To test plagiarism detection:');
      console.log('1. Upload the same answer sheet twice');
      console.log('2. Make sure both are for the same exam\n');
      await mongoose.connection.close();
      process.exit(0);
    }

    // Test with first exam that has multiple submissions
    const [testEvalId, testEvaluations] = multipleSubmissions[0];
    console.log(`🧪 Testing with evaluation: ${testEvalId}`);
    console.log(`📝 Submissions: ${testEvaluations.length}\n`);

    for (const evaluation of testEvaluations) {
      console.log(`  - ${evaluation.metadata?.studentName || 'Unknown'}: ${evaluation.answerSheetPath}`);
    }

    console.log('\n🔍 Running plagiarism analysis...\n');

    // Run plagiarism detection
    const result = await plagiarismDetectorFixed.analyzePlagiarism(testEvalId);

    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('📊 RESULTS');
    console.log('═══════════════════════════════════════════════════════════\n');

    if (result.success) {
      console.log('✅ Analysis completed successfully\n');

      console.log('Summary:');
      console.log(`  Total Comparisons: ${result.data.summary.totalComparisons}`);
      console.log(`  Flagged Cases: ${result.data.summary.flaggedCases}`);
      console.log(`  High Risk: ${result.data.summary.highRiskCases}`);
      console.log(`  Medium Risk: ${result.data.summary.mediumRiskCases}`);
      console.log(`  Low Risk: ${result.data.summary.lowRiskCases}\n`);

      if (result.data.results.length > 0) {
        console.log('Flagged Cases:');
        for (const flagged of result.data.results) {
          console.log(`  ${flagged.student1.name} vs ${flagged.student2.name}: ${flagged.similarity}% (${flagged.flagLevel})`);
        }
      } else {
        console.log('No flagged cases found');
      }

      console.log('\nAll Comparisons:');
      for (const comp of result.data.allComparisons) {
        console.log(`  ${comp.student1.name} vs ${comp.student2.name}: ${comp.similarity}% (${comp.flagLevel})`);
      }
    } else {
      console.log(`❌ Analysis failed: ${result.message}`);
    }

    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('✅ Test complete!');
    console.log('═══════════════════════════════════════════════════════════\n');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  }
}

testPlagiarismDetection();
