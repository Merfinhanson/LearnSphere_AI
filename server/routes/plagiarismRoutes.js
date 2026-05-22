// Plagiarism Detection API Routes
import express from 'express';
import plagiarismService from '../services/plagiarismService.js';
import plagiarismDetectorFixed from '../services/plagiarismDetectorFixed.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import Evaluation from '../models/Evaluation.js';

const router = express.Router();

// Middleware to ensure only teachers can access plagiarism features
const requireTeacher = requireRole(['teacher']);

// POST /api/plagiarism/analyze - Start plagiarism analysis for an exam with PDF verification
router.post('/analyze', authenticateToken, requireTeacher, async (req, res) => {
  try {
    const { examId, subject } = req.body;
    const teacherId = req.user.id;
    
    if (!examId && !subject) {
      return res.status(400).json({
        success: false,
        message: 'Either examId or subject is required'
      });
    }
    
    console.log(`🔍 Starting plagiarism analysis for exam ${examId || 'all'} / subject ${subject || 'all'}`);
    
    // If examId provided, use it directly
    if (examId) {
      const analysisResult = await plagiarismDetectorFixed.analyzePlagiarism(examId);
      
      if (!analysisResult.success) {
        return res.status(400).json({
          success: false,
          message: analysisResult.message
        });
      }
      
      return res.json({
        success: true,
        message: 'Plagiarism analysis completed successfully',
        data: {
          summary: analysisResult.data.summary,
          flaggedCases: analysisResult.data.results,
          allComparisons: analysisResult.data.allComparisons,
          verificationMethod: 'PDF Cross-Verification',
          status: 'completed'
        }
      });
    }
    
    // If subject provided, analyze all evaluations for that subject
    if (subject) {
      console.log(`📚 Analyzing all submissions for subject: ${subject}`);
      
      // Get all evaluations for this subject
      const evaluations = await Evaluation.find({ subject: subject }).lean();
      
      if (evaluations.length < 2) {
        return res.status(400).json({
          success: false,
          message: `Not enough submissions for subject "${subject}" (found ${evaluations.length}, need at least 2)`
        });
      }
      
      console.log(`📝 Found ${evaluations.length} submissions for subject "${subject}"`);
      
      // Collect all student answers from all evaluations
      const allStudentAnswers = [];
      
      for (const evaluation of evaluations) {
        try {
          const answers = await plagiarismDetectorFixed.collectStudentAnswersFromPDFs(evaluation._id.toString());
          allStudentAnswers.push(...answers);
        } catch (err) {
          console.warn(`⚠️ Error collecting answers from evaluation ${evaluation._id}: ${err.message}`);
        }
      }
      
      if (allStudentAnswers.length < 2) {
        return res.status(400).json({
          success: false,
          message: `Could not extract answers from submissions (found ${allStudentAnswers.length}, need at least 2)`
        });
      }
      
      console.log(`✅ Collected ${allStudentAnswers.length} student answers for comparison`);
      
      // Compare all pairs of students
      const plagiarismResults = [];
      const comparisons = [];
      
      for (let i = 0; i < allStudentAnswers.length; i++) {
        for (let j = i + 1; j < allStudentAnswers.length; j++) {
          const student1 = allStudentAnswers[i];
          const student2 = allStudentAnswers[j];
          
          console.log(`\n📊 Comparing: ${student1.studentName} vs ${student2.studentName}`);
          
          // Calculate similarity
          const similarity = plagiarismDetectorFixed.calculateSimilarity(student1.answerText, student2.answerText);
          
          // Determine flag level
          let flagLevel = 'None';
          if (similarity >= plagiarismDetectorFixed.highThreshold) flagLevel = 'High';
          else if (similarity >= plagiarismDetectorFixed.mediumThreshold) flagLevel = 'Medium';
          else if (similarity >= plagiarismDetectorFixed.lowThreshold) flagLevel = 'Low';
          
          const comparison = {
            student1: {
              name: student1.studentName,
              rollNumber: student1.studentRollNo,
              evaluationId: student1.evaluationId,
            },
            student2: {
              name: student2.studentName,
              rollNumber: student2.studentRollNo,
              evaluationId: student2.evaluationId,
            },
            similarity: Math.round(similarity * 100),
            flagLevel,
            timestamp: new Date().toISOString(),
          };
          
          comparisons.push(comparison);
          
          if (similarity >= plagiarismDetectorFixed.lowThreshold) {
            plagiarismResults.push(comparison);
            console.log(`⚠️ FLAGGED: ${similarity.toFixed(2)} (${flagLevel})`);
          } else {
            console.log(`✅ OK: ${similarity.toFixed(2)}`);
          }
        }
      }
      
      // Generate summary
      const summary = {
        totalSubmissions: evaluations.length,
        totalComparisons: comparisons.length,
        flaggedCases: plagiarismResults.length,
        highRiskCases: plagiarismResults.filter(r => r.flagLevel === 'High').length,
        mediumRiskCases: plagiarismResults.filter(r => r.flagLevel === 'Medium').length,
        lowRiskCases: plagiarismResults.filter(r => r.flagLevel === 'Low').length
      };
      
      return res.json({
        success: true,
        message: `Plagiarism analysis completed for ${evaluations.length} submissions`,
        data: {
          summary,
          flaggedCases: plagiarismResults,
          allComparisons: comparisons,
          verificationMethod: 'PDF Cross-Verification',
          status: 'completed'
        }
      });
    }
    
  } catch (error) {
    console.error('❌ Plagiarism analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to analyze plagiarism',
      error: error.message
    });
  }
});

// GET /api/plagiarism/report/:examId - Get plagiarism report for an exam
router.get('/report/:examId', authenticateToken, requireTeacher, async (req, res) => {
  try {
    const { examId } = req.params;
    
    const report = await plagiarismService.getReport(examId);
    
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Plagiarism report not found. Run analysis first.'
      });
    }
    
    res.json({
      success: true,
      data: report
    });
    
  } catch (error) {
    console.error('❌ Error fetching plagiarism report:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch plagiarism report',
      error: error.message
    });
  }
});

// GET /api/plagiarism/reports - Get all plagiarism reports for teacher
router.get('/reports', authenticateToken, requireTeacher, async (req, res) => {
  try {
    const teacherId = req.user.id;
    const filters = {
      subject: req.query.subject,
      status: req.query.status,
      flagLevel: req.query.flagLevel
    };
    
    // Remove undefined filters
    Object.keys(filters).forEach(key => {
      if (!filters[key]) delete filters[key];
    });
    
    const reports = await plagiarismService.getTeacherReports(teacherId, filters);
    
    res.json({
      success: true,
      data: reports,
      count: reports.length
    });
    
  } catch (error) {
    console.error('❌ Error fetching teacher reports:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reports',
      error: error.message
    });
  }
});

// GET /api/plagiarism/compare/:student1/:student2/:examId - Compare two students
router.get('/compare/:student1/:student2/:examId', authenticateToken, requireTeacher, async (req, res) => {
  try {
    const { student1, student2, examId } = req.params;
    
    const comparison = await plagiarismService.compareStudents(student1, student2, examId);
    
    res.json({
      success: true,
      data: comparison
    });
    
  } catch (error) {
    console.error('❌ Error comparing students:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to compare students',
      error: error.message
    });
  }
});

// POST /api/plagiarism/review - Review a plagiarism case
router.post('/review', authenticateToken, requireTeacher, async (req, res) => {
  try {
    const { reportId, resultId, decision, notes } = req.body;
    const reviewerId = req.user.id;
    
    if (!reportId || !resultId || !decision) {
      return res.status(400).json({
        success: false,
        message: 'Report ID, result ID, and decision are required'
      });
    }
    
    const validDecisions = ['No Action', 'Warning', 'Investigation', 'Penalty'];
    if (!validDecisions.includes(decision)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid decision. Must be one of: ' + validDecisions.join(', ')
      });
    }
    
    const updatedReport = await plagiarismService.reviewCase(
      reportId, 
      resultId, 
      reviewerId, 
      decision, 
      notes
    );
    
    res.json({
      success: true,
      message: 'Case reviewed successfully',
      data: {
        report_id: updatedReport._id,
        status: updatedReport.status,
        decision,
        notes
      }
    });
    
  } catch (error) {
    console.error('❌ Error reviewing case:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to review case',
      error: error.message
    });
  }
});

// GET /api/plagiarism/dashboard - Get dashboard statistics
router.get('/dashboard', authenticateToken, requireTeacher, async (req, res) => {
  try {
    const teacherId = req.user.id;
    
    const stats = await plagiarismService.getDashboardStats(teacherId);
    
    res.json({
      success: true,
      data: stats
    });
    
  } catch (error) {
    console.error('❌ Error fetching dashboard stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard statistics',
      error: error.message
    });
  }
});

// GET /api/plagiarism/status/:examId - Check analysis status
router.get('/status/:examId', authenticateToken, requireTeacher, async (req, res) => {
  try {
    const { examId } = req.params;
    
    const report = await plagiarismService.getReport(examId);
    
    if (!report) {
      return res.json({
        success: true,
        data: {
          status: 'Not Started',
          message: 'No plagiarism analysis found for this exam'
        }
      });
    }
    
    res.json({
      success: true,
      data: {
        status: report.status,
        summary: report.summary,
        created_at: report.createdAt,
        updated_at: report.updatedAt
      }
    });
    
  } catch (error) {
    console.error('❌ Error checking status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check analysis status',
      error: error.message
    });
  }
});

export default router;