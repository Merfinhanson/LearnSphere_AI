import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { runEvaluationPipeline } from '../services/pipelineService.js';

(async () => {
  try {
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    const uploadsDir = path.join(__dirname, '..', 'uploads');

    const files = fs.readdirSync(uploadsDir).filter(f => !f.startsWith('.'));
    if (files.length === 0) {
      console.error('No uploaded files found in uploads/');
      process.exit(1);
    }

    // Helper to pick the latest file matching a pattern by lexicographic order
    const pickLatest = (pattern) => {
      const matched = files.filter(f => f.toLowerCase().includes(pattern.toLowerCase()));
      if (matched.length === 0) return null;
      matched.sort();
      return path.join(uploadsDir, matched[matched.length - 1]);
    };

    const questionPaper = pickLatest('question_paper') || pickLatest('question-paper') || pickLatest('questionpaper') || pickLatest('question');
    const rubrics = pickLatest('rubric') || pickLatest('rubrics') || pickLatest('rubric.txt');
    const answer = pickLatest('answer_sheet') || pickLatest('answer-sheet') || pickLatest('answer') || pickLatest('test-answer');

    console.log('Detected files:');
    console.log('  Question paper:', questionPaper || 'NONE');
    console.log('  Rubrics:', rubrics || 'NONE');
    console.log('  Answer sheet:', answer || 'NONE');

    if (!questionPaper || !answer) {
      console.error('Missing required files (question paper or answer sheet). Please upload them or provide filenames.');
      process.exit(1);
    }

    const result = await runEvaluationPipeline(questionPaper, rubrics || '', answer);

    console.log('\n--- PIPELINE RESULT SUMMARY ---');
    console.log('TotalMarks:', result.totalMarks);
    console.log('Questions evaluated:', result.questionWiseData?.length || 0);
    if (result.questionWiseData) {
      console.log('Question numbers:', result.questionWiseData.map(q => q.questionNumber || q.number).join(', '));
    }
    console.log('Obtained:', result.obtainedMarks, 'Percentage:', result.percentage);
    console.log('Confidence:', Math.round((result.confidence || 0) * 100) + '%');
  } catch (err) {
    console.error('Error running latest pipeline:', err);
    process.exit(1);
  }
})();
