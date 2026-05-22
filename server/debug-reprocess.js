// Debug the reprocessing issue

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Evaluation from './models/Evaluation.js';
import Result from './models/Result.js';
import fs from 'fs';

dotenv.config();

const debugReprocess = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/evalora-ai');
    console.log('✅ Connected to MongoDB');
    
    const evaluationId = '69d53dcd8af107375dc5404f';
    const evaluation = await Evaluation.findById(evaluationId);
    
    if (!evaluation) {
      console.log('❌ Evaluation not found');
      return;
    }
    
    console.log('📋 Evaluation found:');
    console.log(`  Subject: ${evaluation.subject}`);
    console.log(`  Status: ${evaluation.status}`);
    console.log(`  Question Paper: ${evaluation.questionPaperPath}`);
    console.log(`  Rubrics: ${evaluation.rubricsPath}`);
    console.log(`  Answer Sheet: ${evaluation.answerSheetPath}`);
    
    // Check if files exist
    console.log('\n📁 File existence check:');
    const files = [
      { name: 'Question Paper', path: evaluation.questionPaperPath },
      { name: 'Rubrics', path: evaluation.rubricsPath },
      { name: 'Answer Sheet', path: evaluation.answerSheetPath }
    ];
    
    for (const file of files) {
      const exists = fs.existsSync(file.path);
      console.log(`  ${file.name}: ${exists ? '✅ EXISTS' : '❌ MISSING'} - ${file.path}`);
    }
    
    // Check current result
    const result = await Result.findOne({ evaluationId: evaluation._id });
    console.log('\n📊 Current result:');
    console.log(`  Marks: ${result.obtainedMarks}/${result.totalMarks} (${result.percentage}%)`);
    console.log(`  Questions: ${result.questionWiseData?.length || 0}`);
    console.log(`  Question Paper Analysis: ${result.questionPaperAnalysis ? 'YES' : 'NO'}`);
    
    if (result.questionPaperAnalysis) {
      console.log(`    - Total Marks: ${result.questionPaperAnalysis.totalMarks}`);
      console.log(`    - Question Count: ${result.questionPaperAnalysis.questionCount}`);
      console.log(`    - Section Count: ${result.questionPaperAnalysis.sectionCount}`);
    }
    
  } catch (error) {
    console.error('❌ Debug failed:', error.message);
  } finally {
    await mongoose.disconnect();
  }
};

debugReprocess();