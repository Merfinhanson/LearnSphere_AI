import express from 'express';
import requireRole from '../middleware/roleMiddleware.js';
import Result from '../models/Result.js';
import User from '../models/User.js';
import mongoose from 'mongoose';

const router = express.Router();

// Apply student role middleware to all routes
router.use(requireRole('student'));

// ─── helpers ──────────────────────────────────────────────────────────────────

const enrichStudentResult = async (result) => {
  let teacherName = 'Unknown Teacher';
  let teacherEmail = '';

  // Try to get teacher information
  if (result.teacherId) {
    try {
      if (mongoose.Types.ObjectId.isValid(result.teacherId)) {
        const teacher = await User.findById(result.teacherId).lean();
        if (teacher) {
          teacherName = teacher.name || 'Unknown Teacher';
          teacherEmail = teacher.email || '';
        }
      } else {
        // Handle mock teacher IDs
        teacherName = 'Demo Teacher';
      }
    } catch (err) {
      console.warn('Error fetching teacher info:', err.message);
    }
  }

  return {
    id: result._id,
    _id: result._id,
    evaluationId: result.evaluationId,
    subject: result.subject,
    totalMarks: result.totalMarks,
    obtainedMarks: result.obtainedMarks,
    percentage: result.percentage,
    grade: getGrade(result.percentage),
    teacherName,
    teacherEmail,
    date: result.createdAt,
    status: 'completed',
    // Defensive defaults to avoid missing fields on client
    questionWiseData: Array.isArray(result.questionWiseData) ? result.questionWiseData : [],
    overallMistakes: result.overallMistakes,
    overallSuggestions: result.overallSuggestions,
    confidence: result.confidence,
    personalizedFeedback: result.personalizedFeedback || null,
    questionPaperAnalysis: result.questionPaperAnalysis,
    markingSchemeAnalysis: result.markingSchemeAnalysis,
  };
};

const getGrade = (percentage) => {
  if (percentage >= 90) return { letter: 'A+', gpa: 4.0 };
  if (percentage >= 80) return { letter: 'A', gpa: 3.7 };
  if (percentage >= 70) return { letter: 'B+', gpa: 3.3 };
  if (percentage >= 60) return { letter: 'B', gpa: 3.0 };
  if (percentage >= 50) return { letter: 'C+', gpa: 2.7 };
  if (percentage >= 40) return { letter: 'C', gpa: 2.0 };
  return { letter: 'F', gpa: 0.0 };
};

// ─── routes ───────────────────────────────────────────────────────────────────

// GET /api/student/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const studentId = req.user.id;
    
    // Get student's results
    const results = await Result.find({ studentId }).sort({ createdAt: -1 }).limit(10).lean();
    
    // Calculate dashboard statistics
    const totalEvaluations = results.length;
    const averageScore = results.length > 0 
      ? Math.round(results.reduce((sum, r) => sum + r.percentage, 0) / results.length)
      : 0;
    const totalMarks = results.reduce((sum, r) => sum + r.obtainedMarks, 0);
    const bestScore = results.length > 0 ? Math.max(...results.map(r => r.percentage)) : 0;
    
    // Subject-wise performance
    const subjectStats = {};
    results.forEach(result => {
      if (!subjectStats[result.subject]) {
        subjectStats[result.subject] = {
          subject: result.subject,
          totalEvaluations: 0,
          totalMarks: 0,
          totalPossible: 0,
          averageScore: 0,
          bestScore: 0
        };
      }
      
      const stats = subjectStats[result.subject];
      stats.totalEvaluations++;
      stats.totalMarks += result.obtainedMarks;
      stats.totalPossible += result.totalMarks;
      stats.bestScore = Math.max(stats.bestScore, result.percentage);
    });
    
    // Calculate averages for each subject
    Object.values(subjectStats).forEach(stats => {
      stats.averageScore = Math.round((stats.totalMarks / stats.totalPossible) * 100) || 0;
    });
    
    // Recent performance trend (last 5 evaluations)
    const recentResults = results.slice(0, 5).reverse();
    const performanceTrend = recentResults.map(result => ({
      date: result.createdAt,
      score: result.percentage,
      subject: result.subject
    }));
    
    return res.json({
      success: true,
      data: {
        totalEvaluations,
        averageScore,
        totalMarks,
        bestScore,
        subjects: Object.values(subjectStats),
        recentEvaluations: results.slice(0, 5),
        performanceTrend,
        scoreProgression: performanceTrend,
        subjectDistribution: Object.values(subjectStats).map(s => ({
          subject: s.subject,
          score: s.averageScore
        }))
      }
    });
  } catch (err) {
    console.error('Student dashboard error:', err);
    return res.status(500).json({ 
      success: false, 
      message: err.message, 
      code: 'INTERNAL_ERROR' 
    });
  }
});

// GET /api/student/results
router.get('/results', async (req, res) => {
  try {
    const studentId = req.user.id;
    
    // Get all results for the student
    const results = await Result.find({ studentId }).sort({ createdAt: -1 }).lean();
    
    // Enrich results with additional information
    const enrichedResults = await Promise.all(results.map(enrichStudentResult));
    
    // Calculate summary statistics
    const totalCount = results.length;
    const averageScore = results.length > 0 
      ? Math.round(results.reduce((sum, r) => sum + r.percentage, 0) / results.length)
      : 0;
    
    return res.json({
      success: true,
      data: {
        results: enrichedResults,
        totalCount,
        averageScore,
        summary: {
          completed: results.length,
          pending: 0, // Students only see completed results
          averageScore,
          bestScore: results.length > 0 ? Math.max(...results.map(r => r.percentage)) : 0
        }
      }
    });
  } catch (err) {
    console.error('Student results error:', err);
    return res.status(500).json({ 
      success: false, 
      message: err.message, 
      code: 'INTERNAL_ERROR' 
    });
  }
});

// GET /api/student/results/:id
router.get('/results/:id', async (req, res) => {
  try {
    const resultId = req.params.id;
    const studentId = req.user.id;
    
    let result;
    
    // Try to find by ObjectId first
    if (mongoose.Types.ObjectId.isValid(resultId)) {
      result = await Result.findOne({ 
        _id: resultId, 
        studentId: studentId 
      }).lean();
    }
    
    // If not found, try by evaluationId
    if (!result) {
      result = await Result.findOne({ 
        evaluationId: resultId, 
        studentId: studentId 
      }).lean();
    }
    
    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Result not found or access denied',
        code: 'NOT_FOUND'
      });
    }
    
    // Enrich with additional information
    const enrichedResult = await enrichStudentResult(result);
    
    return res.json({
      success: true,
      data: enrichedResult
    });
  } catch (err) {
    console.error('Student result detail error:', err);
    return res.status(500).json({ 
      success: false, 
      message: err.message, 
      code: 'INTERNAL_ERROR' 
    });
  }
});

// GET /api/student/analytics
router.get('/analytics', async (req, res) => {
  try {
    const studentId = req.user.id;
    
    // Get all results for analytics
    const results = await Result.find({ studentId }).sort({ createdAt: -1 }).lean();
    
    if (results.length === 0) {
      return res.json({
        success: true,
        data: {
          performanceHistory: [],
          comparisonData: [],
          weakAreas: [],
          strongAreas: [],
          subjectAnalysis: {},
          overallTrends: {}
        }
      });
    }
    
    // Performance history
    const performanceHistory = results.reverse().map(result => ({
      date: new Date(result.createdAt).toLocaleDateString(),
      score: result.percentage,
      subject: result.subject,
      marks: result.obtainedMarks,
      totalMarks: result.totalMarks
    }));
    
    // Subject-wise comparison
    const subjectPerformance = {};
    results.forEach(result => {
      if (!subjectPerformance[result.subject]) {
        subjectPerformance[result.subject] = [];
      }
      subjectPerformance[result.subject].push(result.percentage);
    });
    
    const comparisonData = Object.entries(subjectPerformance).map(([subject, scores]) => ({
      name: subject,
      score: Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length)
    }));
    
    // Identify weak and strong areas
    const weakAreas = [];
    const strongAreas = [];
    
    Object.entries(subjectPerformance).forEach(([subject, scores]) => {
      const avgScore = scores.reduce((sum, score) => sum + score, 0) / scores.length;
      if (avgScore < 60) {
        weakAreas.push(subject);
      } else if (avgScore >= 80) {
        strongAreas.push(subject);
      }
    });
    
    // Overall trends
    const recentResults = results.slice(-5);
    const trend = recentResults.length >= 2 
      ? recentResults[recentResults.length - 1].percentage - recentResults[0].percentage
      : 0;
    
    return res.json({
      success: true,
      data: {
        performanceHistory,
        comparisonData,
        weakAreas,
        strongAreas,
        subjectAnalysis: subjectPerformance,
        overallTrends: {
          trend: trend > 0 ? 'improving' : trend < 0 ? 'declining' : 'stable',
          trendValue: Math.abs(trend),
          totalEvaluations: results.length,
          averageScore: Math.round(results.reduce((sum, r) => sum + r.percentage, 0) / results.length)
        }
      }
    });
  } catch (err) {
    console.error('Student analytics error:', err);
    return res.status(500).json({ 
      success: false, 
      message: err.message, 
      code: 'INTERNAL_ERROR' 
    });
  }
});

// GET /api/student/profile
router.get('/profile', async (req, res) => {
  try {
    const studentId = req.user.id;
    
    // Get student information
    const student = await User.findById(studentId).lean();
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
        code: 'NOT_FOUND'
      });
    }
    
    // Get performance statistics
    const results = await Result.find({ studentId }).lean();
    const totalEvaluations = results.length;
    const averageScore = results.length > 0 
      ? Math.round(results.reduce((sum, r) => sum + r.percentage, 0) / results.length)
      : 0;
    
    return res.json({
      success: true,
      data: {
        id: student._id,
        name: student.name,
        email: student.email,
        rollNumber: student.rollNumber,
        role: student.role,
        joinDate: student.createdAt,
        performance: {
          totalEvaluations,
          averageScore,
          bestScore: results.length > 0 ? Math.max(...results.map(r => r.percentage)) : 0,
          lastEvaluationDate: student.lastEvaluationDate
        }
      }
    });
  } catch (err) {
    console.error('Student profile error:', err);
    return res.status(500).json({ 
      success: false, 
      message: err.message, 
      code: 'INTERNAL_ERROR' 
    });
  }
});

// GET /api/student/notifications
router.get('/notifications', async (req, res) => {
  try {
    const studentId = req.user.id;
    
    // Get recent results as notifications
    const recentResults = await Result.find({ studentId })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();
    
    const notifications = recentResults.map(result => ({
      id: result._id,
      title: 'Evaluation Result Available',
      message: `Your ${result.subject} evaluation result is ready. Score: ${result.obtainedMarks}/${result.totalMarks} (${result.percentage}%)`,
      type: 'evaluation_completed',
      subject: result.subject,
      isRead: false, // In a real app, you'd track this
      priority: result.percentage >= 80 ? 'normal' : result.percentage >= 60 ? 'medium' : 'high',
      createdAt: result.createdAt,
      evaluationId: result._id
    }));
    
    return res.json({
      success: true,
      data: notifications
    });
  } catch (err) {
    console.error('Student notifications error:', err);
    return res.status(500).json({ 
      success: false, 
      message: err.message, 
      code: 'INTERNAL_ERROR' 
    });
  }
});

export default router;