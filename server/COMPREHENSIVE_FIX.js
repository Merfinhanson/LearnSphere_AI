// Comprehensive fix for evaluation system mathematical errors
import mongoose from 'mongoose';
import Result from './models/Result.js';
import Evaluation from './models/Evaluation.js';

const COMPREHENSIVE_FIX = async () => {
  try {
    console.log('🔧 Starting comprehensive fix for evaluation system...');
    
    await mongoose.connect('mongodb://localhost:27017/evalora-ai');
    console.log('✅ Connected to MongoDB');

    // Step 1: Find and fix all results with mathematical errors
    console.log('\n📊 Step 1: Analyzing existing results...');
    const results = await Result.find({});
    console.log(`Found ${results.length} results to analyze`);

    let fixedCount = 0;
    let errorCount = 0;

    for (const result of results) {
      let needsUpdate = false;
      const updates = {};

      // Check for mathematical impossibilities
      if (result.obtainedMarks > result.totalMarks) {
        console.log(`🚨 FIXING: Result ${result._id} had ${result.obtainedMarks}/${result.totalMarks} (impossible)`);
        updates.obtainedMarks = Math.min(result.obtainedMarks, result.totalMarks);
        updates.percentage = Math.round((updates.obtainedMarks / result.totalMarks) * 100);
        needsUpdate = true;
        errorCount++;
      }

      // Check for invalid percentages
      if (result.percentage > 100 || result.percentage < 0 || isNaN(result.percentage)) {
        console.log(`🚨 FIXING: Result ${result._id} had invalid percentage: ${result.percentage}%`);
        const validPercentage = Math.min(100, Math.max(0, Math.round((result.obtainedMarks / result.totalMarks) * 100)));
        updates.percentage = validPercentage;
        needsUpdate = true;
        errorCount++;
      }

      // Check for NaN values in question data
      if (result.questionWiseData && Array.isArray(result.questionWiseData)) {
        let questionDataFixed = false;
        const fixedQuestionData = result.questionWiseData.map(q => {
          const fixed = { ...q };
          
          // Fix NaN values in marks
          if (isNaN(fixed.marks) || !isFinite(fixed.marks)) {
            fixed.marks = 0;
            questionDataFixed = true;
          }
          
          if (isNaN(fixed.totalMarks) || !isFinite(fixed.totalMarks) || fixed.totalMarks <= 0) {
            fixed.totalMarks = 20; // Default
            questionDataFixed = true;
          }

          // Ensure marks don't exceed total marks
          if (fixed.marks > fixed.totalMarks) {
            fixed.marks = fixed.totalMarks;
            questionDataFixed = true;
          }

          // Fix diagram analysis NaN values
          if (fixed.diagramAnalysis) {
            const ensureValidNumber = (value, fallback = 0) => {
              if (value === null || value === undefined || typeof value !== 'number' || isNaN(value) || !isFinite(value)) {
                return fallback;
              }
              return Math.max(0, Math.min(100, Math.round(value)));
            };

            fixed.diagramAnalysis.completeness = ensureValidNumber(fixed.diagramAnalysis.completeness, 0);
            fixed.diagramAnalysis.accuracy = ensureValidNumber(fixed.diagramAnalysis.accuracy, 0);
            fixed.diagramAnalysis.labeling = ensureValidNumber(fixed.diagramAnalysis.labeling, 0);
            fixed.diagramAnalysis.structure = ensureValidNumber(fixed.diagramAnalysis.structure, 0);
            fixed.diagramAnalysis.elements = ensureValidNumber(fixed.diagramAnalysis.elements, 0);
            questionDataFixed = true;
          }

          return fixed;
        });

        if (questionDataFixed) {
          updates.questionWiseData = fixedQuestionData;
          needsUpdate = true;
          console.log(`🔧 Fixed NaN values in question data for result ${result._id}`);
        }

        // Recalculate totals from question data
        const recalculatedObtained = fixedQuestionData.reduce((sum, q) => sum + (q.marks || 0), 0);
        const recalculatedTotal = fixedQuestionData.reduce((sum, q) => sum + (q.totalMarks || 0), 0);
        
        if (recalculatedTotal > 0 && (recalculatedObtained !== result.obtainedMarks || recalculatedTotal !== result.totalMarks)) {
          updates.obtainedMarks = recalculatedObtained;
          updates.totalMarks = recalculatedTotal;
          updates.percentage = Math.round((recalculatedObtained / recalculatedTotal) * 100);
          needsUpdate = true;
          console.log(`🔧 Recalculated totals for result ${result._id}: ${recalculatedObtained}/${recalculatedTotal} (${updates.percentage}%)`);
        }
      }

      // Apply updates if needed
      if (needsUpdate) {
        await Result.findByIdAndUpdate(result._id, updates);
        fixedCount++;
        console.log(`✅ Fixed result ${result._id}`);
      }
    }

    console.log(`\n📊 Fix Summary:`);
    console.log(`   Total results analyzed: ${results.length}`);
    console.log(`   Results with errors: ${errorCount}`);
    console.log(`   Results fixed: ${fixedCount}`);

    // Step 2: Validate all results are now mathematically correct
    console.log('\n🔍 Step 2: Validating all results...');
    const validatedResults = await Result.find({});
    let validationErrors = 0;

    for (const result of validatedResults) {
      // Check for mathematical impossibilities
      if (result.obtainedMarks > result.totalMarks) {
        console.error(`❌ VALIDATION FAILED: Result ${result._id} still has ${result.obtainedMarks}/${result.totalMarks}`);
        validationErrors++;
      }

      // Check for invalid percentages
      if (result.percentage > 100 || result.percentage < 0 || isNaN(result.percentage)) {
        console.error(`❌ VALIDATION FAILED: Result ${result._id} still has invalid percentage: ${result.percentage}%`);
        validationErrors++;
      }

      // Check question data
      if (result.questionWiseData && Array.isArray(result.questionWiseData)) {
        for (const q of result.questionWiseData) {
          if (q.marks > q.totalMarks) {
            console.error(`❌ VALIDATION FAILED: Question ${q.questionNumber} in result ${result._id} has ${q.marks}/${q.totalMarks}`);
            validationErrors++;
          }
          
          if (q.diagramAnalysis) {
            const values = [q.diagramAnalysis.completeness, q.diagramAnalysis.accuracy, q.diagramAnalysis.labeling, q.diagramAnalysis.structure];
            for (const value of values) {
              if (isNaN(value) || !isFinite(value)) {
                console.error(`❌ VALIDATION FAILED: NaN value found in diagram analysis for result ${result._id}`);
                validationErrors++;
                break;
              }
            }
          }
        }
      }
    }

    if (validationErrors === 0) {
      console.log('✅ All results are now mathematically valid!');
    } else {
      console.error(`❌ ${validationErrors} validation errors still exist`);
    }

    // Step 3: Display current state
    console.log('\n📈 Current System State:');
    const latestResult = await Result.findOne().sort({ createdAt: -1 });
    if (latestResult) {
      console.log(`   Latest result: ${latestResult.obtainedMarks}/${latestResult.totalMarks} (${latestResult.percentage}%)`);
      console.log(`   Questions: ${latestResult.questionWiseData?.length || 0}`);
      console.log(`   Subject: ${latestResult.subject}`);
      console.log(`   Created: ${latestResult.createdAt}`);
    }

    console.log('\n🎉 Comprehensive fix completed!');
    process.exit(0);

  } catch (error) {
    console.error('❌ Fix failed:', error.message);
    process.exit(1);
  }
};

// Run the fix
COMPREHENSIVE_FIX();