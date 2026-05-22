// FIXED PLAGIARISM DETECTOR - Properly extracts and compares student answers
import fs from 'fs';
import PlagiarismReport from '../models/PlagiarismReport.js';
import Result from '../models/Result.js';
import Evaluation from '../models/Evaluation.js';

// Lazy-load pdf-parse to avoid startup issues
let pdfParse = null;
async function getPdfParse() {
  if (!pdfParse) {
    pdfParse = (await import('pdf-parse')).default;
  }
  return pdfParse;
}

class PlagiarismDetectorFixed {
  constructor() {
    this.highThreshold = 0.80;
    this.mediumThreshold = 0.65;
    this.lowThreshold = 0.50;
    this.minAnswerLength = 10;
  }

  /**
   * Extract text from PDF file
   */
  async extractTextFromPDF(filePath) {
    try {
      console.log(`📄 Extracting text from PDF: ${filePath}`);
      const fileBuffer = fs.readFileSync(filePath);
      const pdfParseModule = await getPdfParse();
      const data = await pdfParseModule(fileBuffer);
      const text = data.text;
      console.log(`✅ Extracted ${text.length} characters from PDF`);
      return text;
    } catch (error) {
      console.error(`❌ Error extracting PDF: ${error.message}`);
      throw error;
    }
  }

  /**
   * Calculate similarity between two texts
   */
  calculateSimilarity(textA, textB) {
    if (!textA || !textB) return 0;

    const strA = String(textA).trim().toLowerCase();
    const strB = String(textB).trim().toLowerCase();

    // Exact match
    if (strA === strB) {
      console.log(`🎯 EXACT MATCH DETECTED!`);
      return 1.0;
    }

    // Minimum length check
    if (strA.length < this.minAnswerLength || strB.length < this.minAnswerLength) {
      return 0;
    }

    // N-gram similarity (3-grams)
    const ngramSim = this.ngramSimilarity(strA, strB, 3);

    // Levenshtein similarity
    const levenSim = this.levenshteinSimilarity(strA, strB);

    // Weighted combination
    const combinedScore = ngramSim * 0.65 + levenSim * 0.35;

    console.log(`📊 Similarity: N-gram=${Math.round(ngramSim * 100)}%, Levenshtein=${Math.round(levenSim * 100)}%, Combined=${Math.round(combinedScore * 100)}%`);

    return combinedScore;
  }

  /**
   * N-gram similarity
   */
  ngramSimilarity(strA, strB, n = 3) {
    const ngramsA = this.getNgrams(strA, n);
    const ngramsB = this.getNgrams(strB, n);

    if (ngramsA.size === 0 || ngramsB.size === 0) return 0;

    const intersection = [...ngramsA].filter(x => ngramsB.has(x)).length;
    const union = new Set([...ngramsA, ...ngramsB]).size;

    return union === 0 ? 0 : intersection / union;
  }

  /**
   * Get n-grams from text
   */
  getNgrams(text, n) {
    const ngrams = new Set();
    const words = text.split(/\s+/);

    for (let i = 0; i <= words.length - n; i++) {
      ngrams.add(words.slice(i, i + n).join(' '));
    }

    return ngrams;
  }

  /**
   * Levenshtein similarity
   */
  levenshteinSimilarity(strA, strB) {
    const distance = this.levenshteinDistance(strA, strB);
    const maxLength = Math.max(strA.length, strB.length);
    return maxLength === 0 ? 1 : 1 - distance / maxLength;
  }

  /**
   * Calculate Levenshtein distance
   */
  levenshteinDistance(strA, strB) {
    const matrix = [];

    for (let i = 0; i <= strB.length; i++) {
      matrix[i] = [i];
    }

    for (let j = 0; j <= strA.length; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= strB.length; i++) {
      for (let j = 1; j <= strA.length; j++) {
        if (strB.charAt(i - 1) === strA.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }

    return matrix[strB.length][strA.length];
  }

  /**
   * Collect student answers from PDFs
   */
  async collectStudentAnswersFromPDFs(examId) {
    console.log(`\n📊 Collecting student answers from PDFs for exam ${examId}`);

    try {
      // Get all evaluations for this exam
      const evaluations = await Evaluation.find({ _id: examId }).lean();

      if (!evaluations || evaluations.length === 0) {
        console.log('⚠️ No evaluations found');
        return [];
      }

      const studentAnswers = [];

      for (const evaluation of evaluations) {
        console.log(`\n📋 Processing evaluation: ${evaluation._id}`);

        // Extract answer sheet text
        let answerText = '';
        try {
          answerText = await this.extractTextFromPDF(evaluation.answerSheetPath);
          console.log(`✅ Extracted answer sheet: ${answerText.length} characters`);
        } catch (err) {
          console.warn(`⚠️ Could not extract answer sheet: ${err.message}`);
          continue;
        }

        // Get result for this evaluation
        const result = await Result.findOne({ evaluationId: evaluation._id }).lean();
        if (!result) {
          console.log('⚠️ No result found for evaluation');
          continue;
        }

        // Get student info
        const studentName = evaluation.metadata?.studentName || 'Unknown';
        const studentRollNo = evaluation.metadata?.studentRollNo || '';

        studentAnswers.push({
          evaluationId: evaluation._id.toString(),
          studentName,
          studentRollNo,
          answerText: answerText,
          resultId: result._id.toString(),
          submissionDate: evaluation.createdAt,
        });

        console.log(`✅ Collected answers for: ${studentName}`);
      }

      console.log(`\n✅ Total students collected: ${studentAnswers.length}`);
      return studentAnswers;
    } catch (error) {
      console.error(`❌ Error collecting answers: ${error.message}`);
      throw error;
    }
  }

  /**
   * Perform plagiarism analysis
   */
  async analyzePlagiarism(examId) {
    console.log(`\n🔍 Starting plagiarism analysis for exam: ${examId}`);

    try {
      // Collect all student answers
      const studentAnswers = await this.collectStudentAnswersFromPDFs(examId);

      if (studentAnswers.length < 2) {
        console.log('⚠️ Need at least 2 submissions for plagiarism analysis');
        return {
          success: false,
          message: 'Not enough submissions for analysis',
          data: null,
        };
      }

      console.log(`\n🔄 Comparing ${studentAnswers.length} submissions...`);

      const plagiarismResults = [];
      const comparisons = [];

      // Compare each pair of students
      for (let i = 0; i < studentAnswers.length; i++) {
        for (let j = i + 1; j < studentAnswers.length; j++) {
          const student1 = studentAnswers[i];
          const student2 = studentAnswers[j];

          console.log(`\n📊 Comparing: ${student1.studentName} vs ${student2.studentName}`);

          // Calculate similarity
          const similarity = this.calculateSimilarity(student1.answerText, student2.answerText);

          // Determine flag level
          let flagLevel = 'None';
          if (similarity >= this.highThreshold) flagLevel = 'High';
          else if (similarity >= this.mediumThreshold) flagLevel = 'Medium';
          else if (similarity >= this.lowThreshold) flagLevel = 'Low';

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

          if (similarity >= this.lowThreshold) {
            plagiarismResults.push(comparison);
            console.log(`⚠️ FLAGGED: ${similarity.toFixed(2)} (${flagLevel})`);
          } else {
            console.log(`✅ OK: ${similarity.toFixed(2)}`);
          }
        }
      }

      // Generate summary
      const summary = {
        totalComparisons: comparisons.length,
        flaggedCases: plagiarismResults.length,
        highRiskCases: plagiarismResults.filter(r => r.flagLevel === 'High').length,
        mediumRiskCases: plagiarismResults.filter(r => r.flagLevel === 'Medium').length,
        lowRiskCases: plagiarismResults.filter(r => r.flagLevel === 'Low').length,
      };

      console.log(`\n📊 SUMMARY:`);
      console.log(`  Total Comparisons: ${summary.totalComparisons}`);
      console.log(`  Flagged Cases: ${summary.flaggedCases}`);
      console.log(`  High Risk: ${summary.highRiskCases}`);
      console.log(`  Medium Risk: ${summary.mediumRiskCases}`);
      console.log(`  Low Risk: ${summary.lowRiskCases}`);

      return {
        success: true,
        message: 'Plagiarism analysis completed',
        data: {
          summary,
          results: plagiarismResults,
          allComparisons: comparisons,
        },
      };
    } catch (error) {
      console.error(`❌ Analysis error: ${error.message}`);
      throw error;
    }
  }
}

export default new PlagiarismDetectorFixed();
