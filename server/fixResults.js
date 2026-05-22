// NUCLEAR FIX: Update all existing results to fix NaN values and wrong calculations
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Result from './models/Result.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/evalora-ai';

// Helper to ensure valid numbers
const ensureValidNumber = (value, fallback = 0) => {
  if (value === null || value === undefined || typeof value !== 'number' || isNaN(value) || !isFinite(value)) {
    return fallback;
  }
  return Math.max(0, Math.min(100, Math.round(value)));
};

// Sanitize diagram analysis
const sanitizeDiagramAnalysis = (diagramAnalysis) => {
  if (!diagramAnalysis) return null;
  
  return {
    type: diagramAnalysis.type || null,
    completeness: ensureValidNumber(diagramAnalysis.completeness, 0),
    accuracy: ensureValidNumber(diagramAnalysis.accuracy, 0),
    labeling: ensureValidNumber(diagramAnalysis.labeling, 0),
    structure: ensureValidNumber(diagramAnalysis.structure, 0),
    marks: ensureValidNumber(diagramAnalysis.marks, 0),
    elements: ensureValidNumber(diagramAnalysis.elements, 0),
    feedback: Array.isArray(diagramAnalysis.feedback) ? diagramAnalysis.feedback : [],
    suggestions: Array.isArray(diagramAnalysis.suggestions) ? diagramAnalysis.suggestions : []
  };
};

async function fixResults() {
  try {
    console.log('🔧 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    console.log('\n🔍 Finding all results...');
    const results = await Result.find({});
    console.log(`📊 Found ${results.length} results to fix`);

    let fixed = 0;
    let errors = 0;

    for (const result of results) {
      try {
        console.log(`\n🔧 Fixing result ${result._id}...`);
        
        let needsUpdate = false;

        // Fix question-wise data
        if (result.questionWiseData && Array.isArray(result.questionWiseData)) {
          result.questionWiseData = result.questionWiseData.map(question => {
            const sanitized = { ...question };
            
            // Sanitize diagram analysis if present
            if (question.diagramAnalysis) {
              const oldDiagram = JSON.stringify(question.diagramAnalysis);
              sanitized.diagramAnalysis = sanitizeDiagramAnalysis(question.diagramAnalysis);
              const newDiagram = JSON.stringify(sanitized.diagramAnalysis);
              
              if (oldDiagram !== newDiagram) {
                console.log(`  ✅ Fixed diagram analysis for Q${question.questionNumber}`);
                needsUpdate = true;
              }
            }
            
            return sanitized;
          });
        }

        // Recalculate total marks from question paper analysis if available
        if (result.questionPaperAnalysis && result.questionPaperAnalysis.totalMarks) {
          const correctTotalMarks = result.questionPaperAnalysis.totalMarks;
          if (result.totalMarks !== correctTotalMarks) {
            console.log(`  🔧 Fixing total marks: ${result.totalMarks} → ${correctTotalMarks}`);
            result.totalMarks = correctTotalMarks;
            needsUpdate = true;
          }
        }

        // Recalculate obtained marks from question-wise data
        const calculatedObtainedMarks = result.questionWiseData.reduce((sum, q) => sum + (q.marks || 0), 0);
        if (result.obtainedMarks !== calculatedObtainedMarks) {
          console.log(`  🔧 Fixing obtained marks: ${result.obtainedMarks} → ${calculatedObtainedMarks}`);
          result.obtainedMarks = calculatedObtainedMarks;
          needsUpdate = true;
        }

        // Ensure obtained marks don't exceed total marks
        if (result.obtainedMarks > result.totalMarks) {
          console.log(`  🚨 Obtained marks (${result.obtainedMarks}) exceed total marks (${result.totalMarks}), capping...`);
          result.obtainedMarks = result.totalMarks;
          needsUpdate = true;
        }

        // Recalculate percentage
        const correctPercentage = Math.min(100, Math.max(0, Math.round((result.obtainedMarks / result.totalMarks) * 100)));
        if (result.percentage !== correctPercentage) {
          console.log(`  🔧 Fixing percentage: ${result.percentage}% → ${correctPercentage}%`);
          result.percentage = correctPercentage;
          needsUpdate = true;
        }

        if (needsUpdate) {
          await result.save();
          console.log(`  ✅ Result ${result._id} fixed and saved`);
          fixed++;
        } else {
          console.log(`  ℹ️  Result ${result._id} already correct`);
        }

      } catch (err) {
        console.error(`  ❌ Error fixing result ${result._id}:`, err.message);
        errors++;
      }
    }

    console.log(`\n📊 Summary:`);
    console.log(`  ✅ Fixed: ${fixed} results`);
    console.log(`  ℹ️  Already correct: ${results.length - fixed - errors} results`);
    console.log(`  ❌ Errors: ${errors} results`);

    console.log('\n✅ Done! Closing connection...');
    await mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  }
}

// Run the fix
fixResults();
