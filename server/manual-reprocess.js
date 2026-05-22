// Manual reprocessing with detailed logging

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Evaluation from './models/Evaluation.js';
import Result from './models/Result.js';
import { runEvaluationPipeline } from './services/pipelineService.js';

dotenv.config();

const manualReprocess = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/evalora-ai');
    console.log('✅ Connected to MongoDB');
    
    const evaluationId = '69d53dcd8af107375dc5404f';
    const evaluation = await Evaluation.findById(evaluationId);
    
    console.log('🔄 Starting manual reprocessing...');
    console.log(`📋 Evaluation: ${evaluation.subject} - ${evaluation.metadata?.studentName}`);
    
    // Run the enhanced pipeline
    console.log('🚀 Running enhanced evaluation pipeline...');
    const result = await runEvaluationPipeline(
      evaluation.questionPaperPath,
      evaluation.rubricsPath,
      evaluation.answerSheetPath
    );
    
    console.log('\n📊 Pipeline Results:');
    console.log(`  Total Marks: ${result.totalMarks}`);
    console.log(`  Obtained Marks: ${result.obtainedMarks}`);
    console.log(`  Percentage: ${result.percentage}%`);
    console.log(`  Questions: ${result.questionWiseData?.length || 0}`);
    console.log(`  Confidence: ${result.confidence}`);
    
    if (result.questionPaperAnalysis) {
      console.log('\n📄 Question Paper Analysis:');
      console.log(`  Total Marks: ${result.questionPaperAnalysis.totalMarks}`);
      console.log(`  Questions: ${result.questionPaperAnalysis.questions?.length || 0}`);
      console.log(`  Sections: ${result.questionPaperAnalysis.sections?.length || 0}`);
      
      if (result.questionPaperAnalysis.sections) {
        result.questionPaperAnalysis.sections.forEach(s => {
          console.log(`    - Section ${s.name}: ${s.totalMarks} marks`);
        });
      }
    }
    
    // Update the result in database
    console.log('\n💾 Updating database...');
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
    
    console.log('✅ Database updated successfully!');
    console.log(`🎯 Final result: ${updatedResult.obtainedMarks}/${updatedResult.totalMarks} (${updatedResult.percentage}%)`);
    
  } catch (error) {
    console.error('❌ Manual reprocessing failed:', error);
    console.error(error.stack);
  } finally {
    await mongoose.disconnect();
    console.log('👋 Disconnected from MongoDB');
  }
};

manualReprocess();