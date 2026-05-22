// Script to re-process existing evaluations with the new analyzer

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Evaluation from './models/Evaluation.js';
import Result from './models/Result.js';
import { runEvaluationPipeline } from './services/pipelineService.js';

dotenv.config();

const reprocessEvaluation = async (evaluationId) => {
  try {
    console.log(`🔄 Re-processing evaluation: ${evaluationId}`);
    
    // Find the evaluation
    const evaluation = await Evaluation.findById(evaluationId);
    if (!evaluation) {
      throw new Error(`Evaluation not found: ${evaluationId}`);
    }
    
    console.log(`📋 Found evaluation for subject: ${evaluation.subject}`);
    console.log(`📄 Files: QP=${evaluation.questionPaperPath}, Rubric=${evaluation.rubricsPath}, Answer=${evaluation.answerSheetPath}`);
    
    // Run the enhanced pipeline
    const result = await runEvaluationPipeline(
      evaluation.questionPaperPath,
      evaluation.rubricsPath,
      evaluation.answerSheetPath
    );
    
    console.log(`✅ Pipeline complete: ${result.obtainedMarks}/${result.totalMarks} (${result.percentage}%)`);
    
    // Update the existing result
    const updatedResult = await Result.findOneAndUpdate(
      { evaluationId: evaluation._id },
      {
        totalMarks: result.totalMarks,
        obtainedMarks: result.obtainedMarks,
        percentage: result.percentage,
        questionWiseData: result.questionWiseData,
        overallMistakes: result.overallMistakes,
        overallSuggestions: result.overallSuggestions,
        confidence: result.confidence,
        questionPaperAnalysis: result.questionPaperAnalysis ? {
          totalMarks: result.questionPaperAnalysis.totalMarks,
          questionCount: result.questionPaperAnalysis.metadata?.questionCount || 0,
          sectionCount: result.questionPaperAnalysis.metadata?.sectionCount || 0,
          sections: result.questionPaperAnalysis.sections?.map(s => ({
            name: s.name,
            title: s.title,
            totalMarks: s.totalMarks
          })) || [],
        } : undefined,
        markingSchemeAnalysis: result.markingSchemeAnalysis ? {
          questionsWithRubrics: result.markingSchemeAnalysis.metadata?.questionsWithRubrics || 0,
        } : undefined,
      },
      { new: true }
    );
    
    console.log(`📄 Result updated: ${updatedResult._id}`);
    console.log(`🎯 New marks: ${updatedResult.obtainedMarks}/${updatedResult.totalMarks} (${updatedResult.percentage}%)`);
    
    return updatedResult;
    
  } catch (error) {
    console.error(`❌ Re-processing failed:`, error.message);
    throw error;
  }
};

const main = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/evalora-ai');
    console.log('✅ Connected to MongoDB');
    
    // Find the specific evaluation by ID
    const evaluationId = '69d53dcd8af107375dc5404f'; // Merfin's evaluation
    console.log(`🎯 Re-processing specific evaluation: ${evaluationId}`);
    
    await reprocessEvaluation(evaluationId);
    
    console.log(`\n✅ Re-processing complete!`);
    
  } catch (error) {
    console.error('❌ Script failed:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('👋 Disconnected from MongoDB');
  }
};

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { reprocessEvaluation };