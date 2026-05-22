import path from 'path';
import { fileURLToPath } from 'url';
import { runEvaluationPipeline } from '../services/pipelineService.js';

(async () => {
  try {
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);

    const questionPaper = path.join(__dirname, '..', 'uploads', 'test.pdf');
    const rubrics = path.join(__dirname, '..', 'uploads', 'test-rubric.txt');
    const answer = path.join(__dirname, '..', 'uploads', 'test-answer.txt');

    console.log('Running pipeline with:');
    console.log('  Question paper:', questionPaper);
    console.log('  Rubrics:', rubrics);
    console.log('  Answer sheet:', answer);

    const result = await runEvaluationPipeline(questionPaper, rubrics, answer);

    console.log('\n--- PIPELINE RESULT SUMMARY ---');
    console.log('TotalMarks:', result.totalMarks);
    console.log('Questions evaluated:', result.questionWiseData?.length || 0);
    if (result.questionWiseData) {
      console.log('Question numbers:', result.questionWiseData.map(q => q.questionNumber || q.number).join(', '));
    }
    console.log('Obtained:', result.obtainedMarks, 'Percentage:', result.percentage);
    console.log('Confidence:', Math.round((result.confidence || 0) * 100) + '%');
  } catch (err) {
    console.error('Error running pipeline:', err);
  }
})();
