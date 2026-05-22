// TEST API RESPONSE FORMAT
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Result from './models/Result.js';
import Evaluation from './models/Evaluation.js';
import User from './models/User.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/evalora-ai';

// Simulate the enrichResult function
const enrichResult = async (result) => {
  let studentName = 'Unknown';
  let studentRollNo = '';
  let studentEmail = '';
  let createdAt = result.createdAt;

  // Ensure createdAt is a valid date
  if (!createdAt || !(createdAt instanceof Date) || isNaN(createdAt.getTime())) {
    createdAt = new Date();
    console.warn(`⚠️ Invalid createdAt for result ${result._id}, using current date`);
  }

  // Try evaluation metadata first
  try {
    const ev = await Evaluation.findById(result.evaluationId).lean();
    if (ev?.metadata?.studentName) {
      const name = String(ev.metadata.studentName).trim();
      if (name && name !== 'Unassigned' && name !== '') {
        studentName = name;
        console.log(`✅ Got student name from metadata: ${studentName}`);
      }
    }
    if (ev?.metadata?.studentRollNo) {
      const rollNo = String(ev.metadata.studentRollNo).trim();
      if (rollNo && rollNo !== '') {
        studentRollNo = rollNo;
      }
    }
  } catch (err) {
    console.warn(`⚠️ Error fetching evaluation metadata:`, err.message);
  }

  // Fallback to User record
  if ((studentName === 'Unknown' || studentName === 'Unassigned') && result.studentId) {
    try {
      const student = await User.findById(result.studentId).lean();
      if (student && student.name) {
        const name = String(student.name).trim();
        if (name && name !== '') {
          studentName = name;
          console.log(`✅ Got student name from User record: ${studentName}`);
        }
      }
      if (student) {
        studentEmail = student.email || '';
        if (!studentRollNo && student.rollNumber) {
          studentRollNo = String(student.rollNumber).trim();
        }
      }
    } catch (err) {
      console.warn(`⚠️ Error fetching User record:`, err.message);
    }
  }

  // Final fallback
  if (!studentName || studentName === 'Unknown' || studentName === 'Unassigned') {
    studentName = 'Unknown Student';
  }

  return {
    id: result._id,
    _id: result._id,
    evaluationId: result.evaluationId,
    studentName,
    studentEmail,
    studentRollNo,
    subject: result.subject,
    marks: `${result.obtainedMarks}/${result.totalMarks}`,
    obtainedMarks: result.obtainedMarks,
    totalMarks: result.totalMarks,
    percentage: result.percentage,
    status: 'completed',
    date: createdAt,
    isProcessing: false,
  };
};

async function testAPIResponse() {
  try {
    console.log('🔧 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    console.log('═══════════════════════════════════════════════════════════');
    console.log('🧪 TESTING API RESPONSE FORMAT');
    console.log('═══════════════════════════════════════════════════════════\n');

    // Simulate /api/teacher/results endpoint
    const results = await Result.find({}).sort({ createdAt: -1 }).lean();
    console.log(`📊 Found ${results.length} results\n`);

    console.log('Enriching results...\n');
    const enrichedResults = await Promise.all(results.map(enrichResult));

    console.log('═══════════════════════════════════════════════════════════');
    console.log('📋 API RESPONSE (What frontend receives):');
    console.log('═══════════════════════════════════════════════════════════\n');

    console.log(JSON.stringify(enrichedResults, null, 2));

    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('✅ VERIFICATION');
    console.log('═══════════════════════════════════════════════════════════\n');

    for (const result of enrichedResults) {
      console.log(`Result: ${result._id}`);
      console.log(`  studentName: "${result.studentName}" ${result.studentName !== 'Unknown' && result.studentName !== 'Unknown Student' ? '✅' : '❌'}`);
      console.log(`  date: ${result.date} ${result.date ? '✅' : '❌'}`);
      console.log(`  percentage: ${result.percentage}% ${result.percentage >= 0 && result.percentage <= 100 ? '✅' : '❌'}`);
      console.log();
    }

    await mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  }
}

testAPIResponse();
