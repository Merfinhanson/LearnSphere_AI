import mongoose from 'mongoose';

// Define schemas directly
const resultSchema = new mongoose.Schema({}, { strict: false });
const evaluationSchema = new mongoose.Schema({}, { strict: false });

const Result = mongoose.model('Result', resultSchema);
const Evaluation = mongoose.model('Evaluation', evaluationSchema);

mongoose.connect('mongodb://localhost:27017/evalora-ai').then(async () => {
  console.log('Clearing all evaluation data...');
  
  // Delete all results and evaluations
  const deletedResults = await Result.deleteMany({});
  const deletedEvaluations = await Evaluation.deleteMany({});
  
  console.log('Deleted ' + deletedResults.deletedCount + ' results');
  console.log('Deleted ' + deletedEvaluations.deletedCount + ' evaluations');
  console.log('Database cleared - ready for fresh evaluations');
  
  process.exit(0);
}).catch(err => {
  console.error('Database connection failed:', err.message);
  process.exit(1);
});