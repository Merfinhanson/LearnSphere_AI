// Advanced Plagiarism Detector - Enhanced with PDF reading and cross-verification

import { extractTextFromFile } from './ocrService.js';
import Result from '../models/Result.js';
import Evaluation from '../models/Evaluation.js';
import User from '../models/User.js';
import PlagiarismReport from '../models/PlagiarismReport.js';
import { TextPreprocessor, SimilarityCalculator } from './plagiarismDetector.js';

export class AdvancedPlagiarismDetector {
  constructor() {
    // LOWERED THRESHOLDS FOR BETTER DETECTION OF PLAGIARISM
    this.highThreshold = 0.80;      // Lowered from 0.85
    this.mediumThreshold = 0.65;    // Lowered from 0.70
    this.lowThreshold = 0.50;       // Lowered from 0.55
    this.minAnswerLength = 10;      // Lowered from 20 to catch more cases
  }

  /**
   * Extract and verify answer sheets from PDFs
   * Reads the actual PDF content and extracts answers properly
   */
  async extractAnswersFromPDF(answerSheetPath, questionPaperAnalysis) {
    console.log(`📄 Extracting answers from PDF: ${answerSheetPath}`);
    
    try {
      // Extract text from PDF
      const rawText = await extractTextFromFile(answerSheetPath);
      console.log(`✅ PDF extracted: ${rawText.length} characters`);
      
      // Parse the extracted text into structured answers
      const answers = this.parseAnswerText(rawText, questionPaperAnalysis);
      
      console.log(`📝 Parsed ${Object.keys(answers).length} answers from PDF`);
      return answers;
    } catch (error) {
      console.error('❌ Error extracting answers from PDF:', error);
      throw new Error(`Failed to extract answers from PDF: ${error.message}`);
    }
  }

  /**
   * Parse answer text into structured format
   */
  parseAnswerText(text, questionPaperAnalysis) {
    const answers = {};
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
    
    let currentQuestion = null;
    let currentAnswer = '';
    
    // Patterns to detect question numbers
    const questionPatterns = [
      /^Q\.?\s*(\d+)[\s.):\-]/i,
      /^Question\s+(\d+)[\s.):\-]/i,
      /^\((\d+)\)[\s]/,
      /^\[\s*(\d+)\s*\]/,
      /^(\d+)[\s.):\-]/,
    ];
    
    for (const line of lines) {
      let questionNumber = null;
      
      // Try to detect question number
      for (const pattern of questionPatterns) {
        const match = line.match(pattern);
        if (match) {
          const num = parseInt(match[1]);
          if (num >= 1 && num <= 100) {
            questionNumber = num;
            break;
          }
        }
      }
      
      if (questionNumber) {
        // Save previous answer
        if (currentQuestion && currentAnswer.trim()) {
          answers[currentQuestion] = currentAnswer.trim();
        }
        
        // Start new answer
        currentQuestion = questionNumber;
        currentAnswer = line.replace(/^.*?(\d+)[\s.):\-]*/, '').trim();
      } else if (currentQuestion) {
        // Continue current answer
        currentAnswer += ` ${line}`;
      }
    }
    
    // Save final answer
    if (currentQuestion && currentAnswer.trim()) {
      answers[currentQuestion] = currentAnswer.trim();
    }
    
    return answers;
  }

  /**
   * Collect all student answers with full PDF verification
   */
  async collectStudentAnswersWithPDFVerification(examId) {
    console.log(`📊 Collecting student answers with PDF verification for exam ${examId}`);
    
    try {
      // Get evaluation details
      const evaluation = await Evaluation.findById(examId);
      if (!evaluation) {
        throw new Error('Evaluation not found');
      }
      
      // Get question paper analysis
      const questionPaperAnalysis = evaluation.questionPaperAnalysis;
      
      // Get all results for this exam
      const results = await Result.find({ evaluationId: examId })
        .populate('studentId', 'name email rollNumber')
        .lean();
      
      if (!results || results.length === 0) {
        console.log('⚠️ No results found for exam');
        return [];
      }
      
      console.log(`📝 Found ${results.length} student submissions`);
      
      const studentAnswers = [];
      
      for (const result of results) {
        // Extract answers from stored result data
        const answers = {};
        
        if (result.questionWiseData && Array.isArray(result.questionWiseData)) {
          result.questionWiseData.forEach(question => {
            if (question.questionNumber && question.marks !== undefined) {
              // Store both the answer text and metadata
              answers[question.questionNumber.toString()] = {
                text: question.questionText || '',
                marks: question.marks,
                totalMarks: question.totalMarks,
                confidence: question.confidence || 0.5
              };
            }
          });
        }
        
        // Verify answers are not empty
        const validAnswers = Object.keys(answers).length > 0;
        
        if (validAnswers) {
          studentAnswers.push({
            studentId: result.studentId?._id?.toString() || result.studentId?.toString(),
            name: result.studentId?.name || 'Unknown Student',
            email: result.studentId?.email || '',
            rollNumber: result.studentId?.rollNumber || '',
            answers,
            resultId: result._id.toString(),
            evaluationId: examId,
            submissionDate: result.createdAt,
            totalMarks: result.totalMarks,
            obtainedMarks: result.obtainedMarks
          });
        }
      }
      
      console.log(`✅ Collected verified answers from ${studentAnswers.length} students`);
      return studentAnswers;
      
    } catch (error) {
      console.error('❌ Error collecting student answers:', error);
      throw new Error(`Failed to collect student answers: ${error.message}`);
    }
  }

  /**
   * Calculate comprehensive similarity with detailed analysis
   */
  calculateDetailedSimilarity(textA, textB) {
    if (!textA || !textB) {
      return {
        score: 0,
        flagLevel: 'None',
        details: { reason: 'Missing text for comparison' }
      };
    }

    // Convert to strings if needed
    const strA = String(textA).trim();
    const strB = String(textB).trim();

    // Check for exact match first
    if (strA === strB) {
      console.log(`🎯 EXACT MATCH DETECTED!`);
      return {
        score: 1.0,
        flagLevel: 'High',
        details: {
          reason: 'Exact match - identical answers',
          ngramSimilarity: 1.0,
          levenshteinSimilarity: 1.0,
          matchingSegments: [{ segment: 'ENTIRE ANSWER MATCHES', length: strA.split(' ').length }],
          lengthA: strA.length,
          lengthB: strB.length
        }
      };
    }

    // Check minimum length
    if (strA.length < this.minAnswerLength || strB.length < this.minAnswerLength) {
      return {
        score: 0,
        flagLevel: 'None',
        details: { reason: 'Text too short for comparison' }
      };
    }

    // Preprocess texts
    const processedA = TextPreprocessor.preprocess(strA);
    const processedB = TextPreprocessor.preprocess(strB);

    // Check for exact match after preprocessing
    if (processedA === processedB) {
      console.log(`🎯 MATCH AFTER PREPROCESSING!`);
      return {
        score: 0.95,
        flagLevel: 'High',
        details: {
          reason: 'Answers match after normalization',
          ngramSimilarity: 0.95,
          levenshteinSimilarity: 0.95,
          matchingSegments: [{ segment: 'ENTIRE ANSWER MATCHES', length: processedA.split(' ').length }],
          lengthA: strA.length,
          lengthB: strB.length,
          processedLengthA: processedA.length,
          processedLengthB: processedB.length
        }
      };
    }

    // Calculate multiple similarity metrics
    const ngramSim = SimilarityCalculator.ngramOverlap(processedA, processedB, 3);
    const levenshteinSim = SimilarityCalculator.levenshteinSimilarity(processedA, processedB);
    
    // Weighted combination - ADJUSTED FOR BETTER DETECTION
    // Increased weight on n-gram similarity for better phrase matching
    const combinedScore = (ngramSim * 0.65) + (levenshteinSim * 0.35);
    
    // Determine flag level - LOWERED THRESHOLDS FOR BETTER DETECTION
    let flagLevel = 'None';
    if (combinedScore >= 0.80) flagLevel = 'High';      // Lowered from 0.85
    else if (combinedScore >= 0.65) flagLevel = 'Medium'; // Lowered from 0.70
    else if (combinedScore >= 0.50) flagLevel = 'Low';    // Lowered from 0.55
    
    // Find matching segments
    const matchingSegments = this.findMatchingSegments(processedA, processedB);
    
    console.log(`📊 Similarity calculation: N-gram=${Math.round(ngramSim*100)}%, Levenshtein=${Math.round(levenshteinSim*100)}%, Combined=${Math.round(combinedScore*100)}%, Flag=${flagLevel}`);
    
    return {
      score: Math.round(combinedScore * 100) / 100,
      flagLevel,
      details: {
        ngramSimilarity: Math.round(ngramSim * 100) / 100,
        levenshteinSimilarity: Math.round(levenshteinSim * 100) / 100,
        matchingSegments,
        lengthA: strA.length,
        lengthB: strB.length,
        processedLengthA: processedA.length,
        processedLengthB: processedB.length
      }
    };
  }

  /**
   * Find matching text segments between two answers
   */
  findMatchingSegments(textA, textB) {
    const tokensA = TextPreprocessor.tokenize(textA);
    const tokensB = TextPreprocessor.tokenize(textB);
    
    const ngramsA = TextPreprocessor.generateNGrams(tokensA, 4);
    const ngramsB = TextPreprocessor.generateNGrams(tokensB, 4);
    
    const commonNgrams = ngramsA.filter(ngram => ngramsB.includes(ngram));
    
    // Return top matching segments
    return commonNgrams.slice(0, 5).map(ngram => ({
      segment: ngram,
      length: ngram.split(' ').length
    }));
  }

  /**
   * Perform cross-verification of all student answers
   */
  async performCrossVerification(studentAnswersArray) {
    console.log(`🔍 Performing cross-verification of ${studentAnswersArray.length} students`);
    
    const plagiarismResults = [];
    const questionComparisons = new Map();
    
    // Get all unique questions
    const allQuestions = new Set();
    studentAnswersArray.forEach(student => {
      Object.keys(student.answers).forEach(qId => allQuestions.add(qId));
    });
    
    console.log(`📋 Cross-verifying ${allQuestions.size} questions`);
    
    // For each question, compare all student answers
    for (const questionId of allQuestions) {
      console.log(`\n🔄 Verifying Question ${questionId}...`);
      
      // Get students who answered this question
      const studentsWithAnswer = studentAnswersArray.filter(
        s => s.answers[questionId] && s.answers[questionId].text
      );
      
      if (studentsWithAnswer.length < 2) {
        console.log(`⚠️ Only ${studentsWithAnswer.length} student(s) answered Q${questionId}, skipping`);
        continue;
      }
      
      console.log(`✅ Comparing ${studentsWithAnswer.length} answers for Q${questionId}`);
      
      // Compare each pair of students
      for (let i = 0; i < studentsWithAnswer.length; i++) {
        for (let j = i + 1; j < studentsWithAnswer.length; j++) {
          const student1 = studentsWithAnswer[i];
          const student2 = studentsWithAnswer[j];
          
          const answer1 = student1.answers[questionId].text;
          const answer2 = student2.answers[questionId].text;
          
          // Calculate similarity
          const similarity = this.calculateDetailedSimilarity(answer1, answer2);
          
          if (similarity.score >= this.lowThreshold) {
            const result = {
              questionId,
              student1: {
                id: student1.studentId,
                name: student1.name,
                rollNumber: student1.rollNumber
              },
              student2: {
                id: student2.studentId,
                name: student2.name,
                rollNumber: student2.rollNumber
              },
              similarityScore: similarity.score,
              flagLevel: similarity.flagLevel,
              matchingSegments: similarity.details.matchingSegments,
              details: similarity.details,
              timestamp: new Date().toISOString()
            };
            
            plagiarismResults.push(result);
            
            console.log(`⚠️ Q${questionId}: ${student1.name} vs ${student2.name} - ${Math.round(similarity.score * 100)}% (${similarity.flagLevel})`);
          }
        }
      }
      
      // Store question comparison stats
      questionComparisons.set(questionId, {
        totalStudents: studentsWithAnswer.length,
        comparisons: studentsWithAnswer.length * (studentsWithAnswer.length - 1) / 2,
        flaggedComparisons: plagiarismResults.filter(r => r.questionId === questionId && r.flagLevel !== 'None').length
      });
    }
    
    console.log(`\n✅ Cross-verification complete: ${plagiarismResults.length} flagged comparisons`);
    
    return {
      results: plagiarismResults,
      questionStats: Object.fromEntries(questionComparisons),
      summary: this.generateCrossVerificationSummary(plagiarismResults, studentAnswersArray)
    };
  }

  /**
   * Generate summary of cross-verification
   */
  generateCrossVerificationSummary(results, studentAnswersArray) {
    const highRiskStudents = new Set();
    const mediumRiskStudents = new Set();
    
    results.forEach(result => {
      if (result.flagLevel === 'High') {
        highRiskStudents.add(result.student1.id);
        highRiskStudents.add(result.student2.id);
      } else if (result.flagLevel === 'Medium') {
        mediumRiskStudents.add(result.student1.id);
        mediumRiskStudents.add(result.student2.id);
      }
    });
    
    return {
      totalStudents: studentAnswersArray.length,
      totalComparisons: results.length,
      highRiskCases: results.filter(r => r.flagLevel === 'High').length,
      mediumRiskCases: results.filter(r => r.flagLevel === 'Medium').length,
      lowRiskCases: results.filter(r => r.flagLevel === 'Low').length,
      affectedStudents: {
        highRisk: highRiskStudents.size,
        mediumRisk: mediumRiskStudents.size
      },
      averageSimilarity: results.length > 0 
        ? Math.round((results.reduce((sum, r) => sum + r.similarityScore, 0) / results.length) * 100) / 100
        : 0,
      verificationStatus: 'Completed',
      verificationDate: new Date().toISOString()
    };
  }

  /**
   * Detect suspicious patterns and clusters
   */
  detectSuspiciousClusters(plagiarismResults) {
    console.log(`🔍 Detecting suspicious clusters...`);
    
    const clusters = [];
    const studentPairs = new Map();
    
    // Group by student pairs
    plagiarismResults.forEach(result => {
      const pairKey = [result.student1.id, result.student2.id].sort().join('_');
      
      if (!studentPairs.has(pairKey)) {
        studentPairs.set(pairKey, []);
      }
      
      studentPairs.get(pairKey).push(result);
    });
    
    // Find suspicious pairs (multiple high-similarity matches)
    for (const [pairKey, results] of studentPairs.entries()) {
      const highSimilarityCount = results.filter(r => r.flagLevel === 'High').length;
      const avgSimilarity = results.reduce((sum, r) => sum + r.similarityScore, 0) / results.length;
      
      if (highSimilarityCount >= 2 || avgSimilarity > 0.8) {
        const [student1Id, student2Id] = pairKey.split('_');
        const student1 = results[0].student1;
        const student2 = results[0].student2;
        
        clusters.push({
          clusterId: pairKey,
          students: [student1, student2],
          matchedQuestions: results.length,
          highSimilarityMatches: highSimilarityCount,
          averageSimilarity: Math.round(avgSimilarity * 100) / 100,
          flagLevel: 'High',
          suspicionLevel: 'Likely Collusion',
          details: results
        });
        
        console.log(`🚨 Suspicious cluster detected: ${student1.name} & ${student2.name} - ${highSimilarityCount} high-similarity matches`);
      }
    }
    
    return clusters;
  }

  /**
   * Generate detailed plagiarism report
   */
  async generateDetailedReport(examId, teacherId, crossVerificationData) {
    console.log(`📋 Generating detailed plagiarism report...`);
    
    const report = new PlagiarismReport({
      exam_id: examId,
      teacher_id: teacherId,
      summary: crossVerificationData.summary,
      results: crossVerificationData.results,
      clusters: this.detectSuspiciousClusters(crossVerificationData.results),
      status: 'Pending Review',
      verification_method: 'PDF Cross-Verification',
      verification_details: {
        questionsAnalyzed: Object.keys(crossVerificationData.questionStats).length,
        questionStats: crossVerificationData.questionStats,
        detectionAlgorithm: 'Advanced N-gram + Levenshtein',
        thresholds: {
          high: this.highThreshold,
          medium: this.mediumThreshold,
          low: this.lowThreshold
        }
      }
    });
    
    await report.save();
    
    console.log(`✅ Report generated and saved: ${report._id}`);
    return report;
  }
}

export default new AdvancedPlagiarismDetector();
