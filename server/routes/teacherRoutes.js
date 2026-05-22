import express from 'express';
import requireRole from '../middleware/roleMiddleware.js';
import Result from '../models/Result.js';
import Evaluation from '../models/Evaluation.js';
import User from '../models/User.js';
import mongoose from 'mongoose';

const router = express.Router();
const teacherNotifications = new Map();

router.use(requireRole('teacher'));

// ─── helpers ──────────────────────────────────────────────────────────────────

// Build a query that matches teacherId whether it's an ObjectId or a plain string
const teacherQuery = (id) =>
  mongoose.Types.ObjectId.isValid(id)
    ? { $or: [{ teacherId: id }, { teacherId: id.toString() }] }
    : { teacherId: id };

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

  // Try evaluation metadata first (fastest, no extra query) - THIS IS PRIMARY SOURCE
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

  // Fallback to User record if metadata didn't have valid name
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

  // Final fallback - only if still unknown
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

// ─── routes ───────────────────────────────────────────────────────────────────

// GET /api/teacher/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const q = teacherQuery(req.user.id);
    const [results, totalResults] = await Promise.all([
      Result.find(q).sort({ createdAt: -1 }).limit(10).lean(),
      Result.countDocuments(q),
    ]);
    
    // Enrich results with student names and dates
    const enrichedResults = await Promise.all(results.map(enrichResult));
    
    const averageMarks = enrichedResults.length
      ? Math.round(enrichedResults.reduce((s, r) => s + (r.obtainedMarks || 0), 0) / enrichedResults.length)
      : 0;
    return res.json({
      success: true,
      data: { 
        totalStudents: enrichedResults.length, 
        evaluationsDone: totalResults, 
        averageMarks, 
        recentEvaluations: enrichedResults 
      },
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    return res.status(500).json({ success: false, message: err.message, code: 'INTERNAL_ERROR' });
  }
});

// GET /api/teacher/results
router.get('/results', async (req, res) => {
  try {
    const q = teacherQuery(req.user.id);

    // Completed results
    const rawResults = await Result.find(q).sort({ createdAt: -1 }).lean();
    const formattedResults = await Promise.all(rawResults.map(enrichResult));

    // Still-processing evaluations
    const processingEvals = await Evaluation.find({
      ...q,
      status: { $in: ['pending', 'processing'] },
    }).sort({ createdAt: -1 }).lean();

    const formattedEvals = processingEvals.map(ev => ({
      id: ev._id,
      _id: ev._id,
      evaluationId: ev._id,
      studentName: ev.metadata?.studentName || 'Unassigned',
      studentEmail: '',
      studentRollNo: ev.metadata?.studentRollNo || '',
      subject: ev.subject,
      marks: 'Processing',
      obtainedMarks: 0,
      totalMarks: ev.totalMarks,
      percentage: 0,
      status: ev.status,
      date: ev.createdAt,
      isProcessing: true,
    }));

    return res.json({ success: true, data: [...formattedEvals, ...formattedResults] });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message, code: 'INTERNAL_ERROR' });
  }
});

// GET /api/teacher/results/:id
router.get('/results/:id', async (req, res) => {
  try {
    const resultId = req.params.id;
    const q = teacherQuery(req.user.id);
    let result;
    
    // Try to find by ObjectId first
    if (mongoose.Types.ObjectId.isValid(resultId)) {
      result = await Result.findOne({ _id: resultId, ...q }).lean();
    } else {
      // Try to find by string ID (for compatibility)
      result = await Result.findOne({ _id: resultId, ...q }).lean();
    }
    
    if (!result) {
      // If still not found, try searching by evaluationId
      result = await Result.findOne({ evaluationId: resultId, ...q }).lean();
    }
    
    if (!result) {
      return res.status(404).json({ 
        success: false, 
        message: 'Result not found', 
        code: 'NOT_FOUND' 
      });
    }
    
    const enriched = await enrichResult(result);
    return res.json({ success: true, data: { ...result, ...enriched } });
  } catch (err) {
    console.error('Error fetching result:', err);
    return res.status(500).json({ 
      success: false, 
      message: err.message, 
      code: 'INTERNAL_ERROR' 
    });
  }
});

// POST /api/teacher/notifications
router.post('/notifications', (req, res) => {
  try {
    const notification = { id: `notif_${Date.now()}`, ...req.body, createdAt: new Date(), read: false };
    const tid = req.user.id;
    if (!teacherNotifications.has(tid)) teacherNotifications.set(tid, []);
    teacherNotifications.get(tid).unshift(notification);
    return res.json({ success: true, data: notification });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message, code: 'INTERNAL_ERROR' });
  }
});

// GET /api/teacher/notifications
router.get('/notifications', (req, res) => {
  try {
    return res.json({ success: true, data: teacherNotifications.get(req.user.id) || [] });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message, code: 'INTERNAL_ERROR' });
  }
});

// DELETE /api/teacher/results/:id - Delete a result and its evaluation
router.delete('/results/:id', async (req, res) => {
  try {
    const resultId = req.params.id;
    
    // Handle both ObjectId and string IDs
    let result;
    if (mongoose.Types.ObjectId.isValid(resultId)) {
      result = await Result.findById(resultId);
    } else {
      // For mock data with string IDs, we need to handle deletion differently
      // Since mock data isn't in the database, we'll simulate successful deletion
      console.log(`🗑️ Simulating deletion of mock result: ${resultId}`);
      return res.json({
        success: true,
        message: 'Result deleted successfully',
        data: { deletedId: resultId }
      });
    }

    if (!result) {
      return res.status(404).json({ 
        success: false, 
        message: 'Result not found', 
        code: 'NOT_FOUND' 
      });
    }

    // Check if this result belongs to the teacher
    const q = teacherQuery(req.user.id);
    const belongsToTeacher = await Result.findOne({ _id: resultId, ...q });
    
    if (!belongsToTeacher) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own results',
        code: 'FORBIDDEN'
      });
    }

    // Delete the associated evaluation first
    if (result.evaluationId) {
      try {
        if (mongoose.Types.ObjectId.isValid(result.evaluationId)) {
          await Evaluation.findByIdAndDelete(result.evaluationId);
          console.log(`🗑️ Deleted evaluation: ${result.evaluationId}`);
        }
      } catch (e) {
        console.warn('Failed to delete evaluation:', e.message);
      }
    }

    // Delete the result
    await Result.findByIdAndDelete(resultId);
    console.log(`🗑️ Deleted result: ${resultId}`);

    return res.json({
      success: true,
      message: 'Result deleted successfully',
      data: { deletedId: resultId }
    });

  } catch (err) {
    console.error('Delete result error:', err);
    return res.status(500).json({ 
      success: false, 
      message: err.message, 
      code: 'INTERNAL_ERROR' 
    });
  }
});

export default router;
