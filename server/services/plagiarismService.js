// Plagiarism Service - Orchestrates detection and reporting
import PlagiarismDetector from './plagiarismDetector.js';
import PlagiarismReport from '../models/PlagiarismReport.js';
import Result from '../models/Result.js';
import User from '../models/User.js';
import Evaluation from '../models/Evaluation.js';

export class PlagiarismService {
  constructor() {
    this.detector = new PlagiarismDetector({
      similarityThreshold: 0.75,
      highThreshold: 0.80,      // Lowered from 0.90
      mediumThreshold: 0.65,    // Lowered from 0.75
      lowThreshold: 0.50,       // Lowered from 0.60
      minAnswerLength: 10       // Lowered from 20
    });
  }

  // Collect all student answers for an exam
  async collectStudentAnswers(examId) {
    console.log(`📊 Collecting student answers for exam ${examId}`);
    
    try {
      // Find all results for this exam
      const results = await Result.find({ evaluationId: examId })
        .populate('studentId', 'name email rollNumber')
        .lean();
      
      if (!results || results.length === 0) {
        console.log('⚠️ No results found for exam');
        return [];
      }
      
      console.log(`📝 Found ${results.length} student submissions`);
      
      // Transform results into format expected by detector
      const studentAnswers = results.map(result => {
        const answers = {};
        
        // Extract answers from questionWiseData
        if (result.questionWiseData && Array.isArray(result.questionWiseData)) {
          result.questionWiseData.forEach(question => {
            if (question.questionNumber && question.questionText) {
              answers[question.questionNumber.toString()] = question.questionText;
            }
          });
        }
        
        return {
          studentId: result.studentId?._id?.toString() || result.studentId?.toString(),
          name: result.studentId?.name || 'Unknown Student',
          email: result.studentId?.email || '',
          rollNumber: result.studentId?.rollNumber || '',
          answers
        };
      });
      
      // Filter out students with no answers
      const validAnswers = studentAnswers.filter(student => 
        Object.keys(student.answers).length > 0
      );
      
      console.log(`✅ Collected answers from ${validAnswers.length} students`);
      return validAnswers;
      
    } catch (error) {
      console.error('❌ Error collecting student answers:', error);
      throw new Error(`Failed to collect student answers: ${error.message}`);
    }
  }

  // Run plagiarism analysis for an exam
  async analyzeExam(examId, teacherId) {
    console.log(`🚀 Starting plagiarism analysis for exam ${examId}`);
    
    try {
      // Check if analysis already exists
      const existingReport = await PlagiarismReport.findByExam(examId);
      if (existingReport) {
        console.log('📋 Existing plagiarism report found');
        return existingReport;
      }
      
      // Get exam details
      const evaluation = await Evaluation.findById(examId);
      if (!evaluation) {
        throw new Error('Exam not found');
      }
      
      // Collect student answers
      const studentAnswers = await this.collectStudentAnswers(examId);
      
      if (studentAnswers.length < 2) {
        console.log('⚠️ Not enough students for plagiarism analysis');
        return null;
      }
      
      // Run plagiarism detection
      const analysisResult = await this.detector.analyzeExam(examId, studentAnswers);
      
      // Create and save plagiarism report
      const report = new PlagiarismReport({
        exam_id: examId,
        teacher_id: teacherId,
        subject: evaluation.subject,
        summary: analysisResult.summary,
        results: analysisResult.results,
        clusters: analysisResult.clusters,
        recommendations: analysisResult.recommendations,
        status: 'Pending'
      });
      
      await report.save();
      
      // Send alerts if high-risk cases found
      if (analysisResult.summary.high_risk > 0) {
        await this.sendPlagiarismAlert(report);
      }
      
      console.log(`✅ Plagiarism analysis completed and saved`);
      return report;
      
    } catch (error) {
      console.error('❌ Plagiarism analysis failed:', error);
      throw new Error(`Plagiarism analysis failed: ${error.message}`);
    }
  }

  // Get plagiarism report for an exam
  async getReport(examId) {
    try {
      const report = await PlagiarismReport.findByExam(examId)
        .populate('results.student_id', 'name email rollNumber')
        .populate('results.matched_with', 'name email rollNumber')
        .populate('clusters.students', 'name email rollNumber');
      
      return report;
    } catch (error) {
      console.error('❌ Error fetching plagiarism report:', error);
      throw new Error(`Failed to fetch report: ${error.message}`);
    }
  }

  // Get all reports for a teacher
  async getTeacherReports(teacherId, filters = {}) {
    try {
      let query = { teacher_id: teacherId };
      
      // Apply filters
      if (filters.subject) {
        query.subject = new RegExp(filters.subject, 'i');
      }
      
      if (filters.status) {
        query.status = filters.status;
      }
      
      if (filters.flagLevel) {
        query['results.flag_level'] = filters.flagLevel;
      }
      
      const reports = await PlagiarismReport.find(query)
        .populate('exam_id', 'subject metadata')
        .sort({ createdAt: -1 })
        .limit(50);
      
      return reports;
    } catch (error) {
      console.error('❌ Error fetching teacher reports:', error);
      throw new Error(`Failed to fetch reports: ${error.message}`);
    }
  }

  // Compare two specific students
  async compareStudents(student1Id, student2Id, examId) {
    try {
      console.log(`🔍 Comparing students ${student1Id} vs ${student2Id} for exam ${examId}`);
      
      // Get both students' answers
      const results = await Result.find({ 
        evaluationId: examId,
        studentId: { $in: [student1Id, student2Id] }
      }).populate('studentId', 'name email rollNumber');
      
      if (results.length !== 2) {
        throw new Error('Could not find answers for both students');
      }
      
      const [result1, result2] = results;
      
      // Extract answers
      const answers1 = {};
      const answers2 = {};
      
      result1.questionWiseData?.forEach(q => {
        if (q.questionNumber && q.questionText) {
          answers1[q.questionNumber.toString()] = q.questionText;
        }
      });
      
      result2.questionWiseData?.forEach(q => {
        if (q.questionNumber && q.questionText) {
          answers2[q.questionNumber.toString()] = q.questionText;
        }
      });
      
      // Compare each question
      const comparisons = [];
      const commonQuestions = Object.keys(answers1).filter(q => answers2[q]);
      
      for (const questionId of commonQuestions) {
        const similarity = this.detector.calculateSimilarity(
          answers1[questionId], 
          answers2[questionId]
        );
        
        const flagLevel = this.detector.getFlagLevel(similarity.score);
        
        comparisons.push({
          question_id: questionId,
          similarity_score: similarity.score,
          flag_level: flagLevel,
          matched_segments: similarity.details.matchingSegments,
          explanation: this.detector.generateExplanation(similarity, flagLevel),
          details: similarity.details
        });
      }
      
      // Calculate overall similarity
      const overallSimilarity = comparisons.length > 0
        ? comparisons.reduce((sum, c) => sum + c.similarity_score, 0) / comparisons.length
        : 0;
      
      return {
        student1: {
          id: result1.studentId._id,
          name: result1.studentId.name,
          email: result1.studentId.email,
          rollNumber: result1.studentId.rollNumber
        },
        student2: {
          id: result2.studentId._id,
          name: result2.studentId.name,
          email: result2.studentId.email,
          rollNumber: result2.studentId.rollNumber
        },
        overall_similarity: Math.round(overallSimilarity * 100) / 100,
        overall_flag_level: this.detector.getFlagLevel(overallSimilarity),
        question_comparisons: comparisons,
        analysis_timestamp: new Date().toISOString()
      };
      
    } catch (error) {
      console.error('❌ Error comparing students:', error);
      throw new Error(`Failed to compare students: ${error.message}`);
    }
  }

  // Mark a plagiarism case as reviewed
  async reviewCase(reportId, resultId, reviewerId, decision, notes) {
    try {
      const report = await PlagiarismReport.findById(reportId);
      if (!report) {
        throw new Error('Report not found');
      }
      
      await report.markAsReviewed(resultId, reviewerId, decision, notes);
      
      // Update report status if all cases reviewed
      const unreviewedCases = report.getUnreviewedCases();
      if (unreviewedCases.length === 0) {
        report.status = 'Completed';
        await report.save();
      }
      
      return report;
    } catch (error) {
      console.error('❌ Error reviewing case:', error);
      throw new Error(`Failed to review case: ${error.message}`);
    }
  }

  // Send plagiarism alert
  async sendPlagiarismAlert(report) {
    try {
      console.log(`🚨 Sending plagiarism alert for exam ${report.exam_id}`);
      
      // Mark alerts as sent
      report.alerts_sent = true;
      await report.save();
      
      // In a real implementation, you would send email/notification here
      console.log(`📧 Alert sent: ${report.summary.high_risk} high-risk cases detected`);
      
      return true;
    } catch (error) {
      console.error('❌ Error sending alert:', error);
      return false;
    }
  }

  // Get dashboard statistics
  async getDashboardStats(teacherId) {
    try {
      const reports = await PlagiarismReport.find({ teacher_id: teacherId });
      
      const stats = {
        total_reports: reports.length,
        pending_reviews: 0,
        high_risk_cases: 0,
        total_flagged: 0,
        recent_activity: []
      };
      
      reports.forEach(report => {
        stats.total_flagged += report.summary.flagged_cases || 0;
        stats.high_risk_cases += report.summary.high_risk || 0;
        stats.pending_reviews += report.getUnreviewedCases().length;
        
        if (report.createdAt > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)) {
          stats.recent_activity.push({
            exam_id: report.exam_id,
            subject: report.subject,
            flagged_cases: report.summary.flagged_cases,
            created_at: report.createdAt
          });
        }
      });
      
      return stats;
    } catch (error) {
      console.error('❌ Error getting dashboard stats:', error);
      throw new Error(`Failed to get stats: ${error.message}`);
    }
  }
}

export default new PlagiarismService();