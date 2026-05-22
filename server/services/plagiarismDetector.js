// Advanced Plagiarism Detection Service
import { createHash } from 'crypto';
import natural from 'natural';

// Text preprocessing utilities
export class TextPreprocessor {
  static stopWords = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by',
    'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did',
    'will', 'would', 'could', 'should', 'may', 'might', 'can', 'this', 'that', 'these', 'those'
  ]);

  static normalize(text) {
    if (!text || typeof text !== 'string') return '';
    
    return text
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ') // Remove punctuation
      .replace(/\s+/g, ' ') // Normalize whitespace
      .trim();
  }

  static removeStopWords(text) {
    return text
      .split(' ')
      .filter(word => word.length > 2 && !this.stopWords.has(word))
      .join(' ');
  }

  static handleOCRNoise(text) {
    // Common OCR corrections
    const corrections = {
      '0': 'o', '1': 'l', '5': 's', '8': 'B',
      'rn': 'm', 'cl': 'd', 'vv': 'w'
    };
    
    let corrected = text;
    Object.entries(corrections).forEach(([wrong, right]) => {
      corrected = corrected.replace(new RegExp(wrong, 'g'), right);
    });
    
    return corrected;
  }

  static preprocess(text) {
    const normalized = this.normalize(text);
    const ocrCorrected = this.handleOCRNoise(normalized);
    const withoutStopWords = this.removeStopWords(ocrCorrected);
    return withoutStopWords;
  }

  static tokenize(text) {
    return natural.WordTokenizer().tokenize(text) || [];
  }

  static generateNGrams(tokens, n = 3) {
    const ngrams = [];
    for (let i = 0; i <= tokens.length - n; i++) {
      ngrams.push(tokens.slice(i, i + n).join(' '));
    }
    return ngrams;
  }
}

// Similarity calculation utilities
export class SimilarityCalculator {
  static cosineSimilarity(vecA, vecB) {
    if (!vecA || !vecB || vecA.length !== vecB.length) return 0;
    
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    
    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }
    
    if (normA === 0 || normB === 0) return 0;
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  static jaccardSimilarity(setA, setB) {
    const intersection = new Set([...setA].filter(x => setB.has(x)));
    const union = new Set([...setA, ...setB]);
    
    if (union.size === 0) return 0;
    return intersection.size / union.size;
  }

  static ngramOverlap(textA, textB, n = 3) {
    const tokensA = TextPreprocessor.tokenize(textA);
    const tokensB = TextPreprocessor.tokenize(textB);
    
    const ngramsA = new Set(TextPreprocessor.generateNGrams(tokensA, n));
    const ngramsB = new Set(TextPreprocessor.generateNGrams(tokensB, n));
    
    return this.jaccardSimilarity(ngramsA, ngramsB);
  }

  static levenshteinSimilarity(strA, strB) {
    const distance = natural.LevenshteinDistance(strA, strB);
    const maxLength = Math.max(strA.length, strB.length);
    
    if (maxLength === 0) return 1;
    return 1 - (distance / maxLength);
  }
}

// Main plagiarism detection engine
export class PlagiarismDetector {
  constructor(options = {}) {
    this.similarityThreshold = options.similarityThreshold || 0.75;
    this.highThreshold = options.highThreshold || 0.90;
    this.mediumThreshold = options.mediumThreshold || 0.75;
    this.lowThreshold = options.lowThreshold || 0.60;
    this.minAnswerLength = options.minAnswerLength || 20;
  }

  // Create text fingerprint for quick comparison
  createFingerprint(text) {
    const processed = TextPreprocessor.preprocess(text);
    const tokens = TextPreprocessor.tokenize(processed);
    const ngrams = TextPreprocessor.generateNGrams(tokens, 4);
    
    // Create hash-based fingerprint
    const fingerprint = ngrams.map(ngram => 
      createHash('md5').update(ngram).digest('hex').substring(0, 8)
    );
    
    return {
      text: processed,
      tokens,
      ngrams: new Set(ngrams),
      fingerprint: new Set(fingerprint),
      length: tokens.length
    };
  }

  // Calculate comprehensive similarity between two texts
  calculateSimilarity(textA, textB) {
    if (!textA || !textB || textA.length < this.minAnswerLength || textB.length < this.minAnswerLength) {
      return { score: 0, details: { reason: 'Text too short' } };
    }

    const fingerprintA = this.createFingerprint(textA);
    const fingerprintB = this.createFingerprint(textB);

    // Multiple similarity metrics
    const ngramSim = SimilarityCalculator.jaccardSimilarity(fingerprintA.ngrams, fingerprintB.ngrams);
    const fingerprintSim = SimilarityCalculator.jaccardSimilarity(fingerprintA.fingerprint, fingerprintB.fingerprint);
    const levenshteinSim = SimilarityCalculator.levenshteinSimilarity(fingerprintA.text, fingerprintB.text);
    
    // Weighted combination
    const combinedScore = (ngramSim * 0.4) + (fingerprintSim * 0.4) + (levenshteinSim * 0.2);

    // Find matching segments
    const matchingSegments = this.findMatchingSegments(fingerprintA, fingerprintB);

    return {
      score: Math.round(combinedScore * 100) / 100,
      details: {
        ngramSimilarity: Math.round(ngramSim * 100) / 100,
        fingerprintSimilarity: Math.round(fingerprintSim * 100) / 100,
        levenshteinSimilarity: Math.round(levenshteinSim * 100) / 100,
        matchingSegments,
        lengthA: fingerprintA.length,
        lengthB: fingerprintB.length
      }
    };
  }

  // Find specific matching text segments
  findMatchingSegments(fingerprintA, fingerprintB) {
    const matches = [];
    const commonNgrams = [...fingerprintA.ngrams].filter(ngram => fingerprintB.ngrams.has(ngram));
    
    // Group consecutive matching n-grams into segments
    const segments = [];
    let currentSegment = '';
    
    for (const ngram of commonNgrams.slice(0, 10)) { // Limit to prevent performance issues
      if (ngram.length > 10) { // Only include meaningful segments
        segments.push(ngram);
      }
    }
    
    return segments.slice(0, 5); // Return top 5 matching segments
  }

  // Determine flag level based on similarity score
  getFlagLevel(score, additionalFactors = {}) {
    const { multipleMatches = false, unusualPatterns = false, clusterSize = 1 } = additionalFactors;
    
    let adjustedScore = score;
    
    // Adjust score based on additional factors
    if (multipleMatches) adjustedScore += 0.1;
    if (unusualPatterns) adjustedScore += 0.1;
    if (clusterSize > 3) adjustedScore += 0.05;
    
    if (adjustedScore >= this.highThreshold) return 'High';
    if (adjustedScore >= this.mediumThreshold) return 'Medium';
    if (adjustedScore >= this.lowThreshold) return 'Low';
    return 'None';
  }

  // Generate explanation for flagged similarity
  generateExplanation(similarity, flagLevel, additionalInfo = {}) {
    const { score, details } = similarity;
    const { matchingSegments = [] } = details;
    
    let explanation = `${Math.round(score * 100)}% similarity detected`;
    
    if (matchingSegments.length > 0) {
      explanation += ` with ${matchingSegments.length} matching text segments`;
    }
    
    if (details.ngramSimilarity > 0.8) {
      explanation += '. High phrase-level similarity found';
    }
    
    if (additionalInfo.multipleQuestions) {
      explanation += ` across ${additionalInfo.multipleQuestions} questions`;
    }
    
    if (flagLevel === 'High') {
      explanation += '. Requires immediate review';
    } else if (flagLevel === 'Medium') {
      explanation += '. Recommended for review';
    }
    
    return explanation;
  }

  // Analyze plagiarism for a single student against all others
  async analyzeStudent(studentAnswers, allStudentAnswers, questionId) {
    const results = [];
    const studentId = studentAnswers.studentId;
    
    console.log(`🔍 Analyzing plagiarism for student ${studentId} on question ${questionId}`);
    
    // Compare with each other student
    for (const otherStudent of allStudentAnswers) {
      if (otherStudent.studentId === studentId) continue;
      
      const studentAnswer = studentAnswers.answers[questionId];
      const otherAnswer = otherStudent.answers[questionId];
      
      if (!studentAnswer || !otherAnswer) continue;
      
      const similarity = this.calculateSimilarity(studentAnswer, otherAnswer);
      
      if (similarity.score >= this.lowThreshold) {
        const flagLevel = this.getFlagLevel(similarity.score);
        const explanation = this.generateExplanation(similarity, flagLevel);
        
        results.push({
          student_id: studentId,
          matched_with: otherStudent.studentId,
          matched_with_name: otherStudent.name || 'Unknown',
          question_id: questionId,
          similarity_score: similarity.score,
          flag_level: flagLevel,
          matched_segments: similarity.details.matchingSegments,
          explanation,
          details: similarity.details,
          timestamp: new Date().toISOString()
        });
        
        console.log(`⚠️ Flagged: ${studentId} vs ${otherStudent.studentId} - ${Math.round(similarity.score * 100)}% similarity`);
      }
    }
    
    return results;
  }

  // Detect suspicious clusters of similar answers
  detectClusters(plagiarismResults) {
    const clusters = new Map();
    
    // Group by similarity patterns
    for (const result of plagiarismResults) {
      const key = `${result.question_id}_${Math.floor(result.similarity_score * 10)}`;
      
      if (!clusters.has(key)) {
        clusters.set(key, []);
      }
      
      clusters.get(key).push(result);
    }
    
    // Find suspicious clusters (3+ students with high similarity)
    const suspiciousClusters = [];
    
    for (const [key, results] of clusters.entries()) {
      if (results.length >= 3 && results[0].similarity_score > 0.8) {
        const studentIds = new Set();
        results.forEach(r => {
          studentIds.add(r.student_id);
          studentIds.add(r.matched_with);
        });
        
        suspiciousClusters.push({
          cluster_id: key,
          question_id: results[0].question_id,
          student_count: studentIds.size,
          students: Array.from(studentIds),
          average_similarity: results.reduce((sum, r) => sum + r.similarity_score, 0) / results.length,
          flag_level: 'High',
          explanation: `Cluster of ${studentIds.size} students with unusually similar answers`
        });
      }
    }
    
    return suspiciousClusters;
  }

  // Main analysis function for entire exam
  async analyzeExam(examId, allStudentAnswers) {
    console.log(`🚀 Starting plagiarism analysis for exam ${examId} with ${allStudentAnswers.length} students`);
    
    const allResults = [];
    const questionIds = new Set();
    
    // Collect all question IDs
    allStudentAnswers.forEach(student => {
      Object.keys(student.answers || {}).forEach(qId => questionIds.add(qId));
    });
    
    console.log(`📝 Analyzing ${questionIds.size} questions`);
    
    // Analyze each question
    for (const questionId of questionIds) {
      console.log(`📋 Processing question ${questionId}...`);
      
      // Get students who answered this question
      const studentsWithAnswers = allStudentAnswers.filter(
        student => student.answers && student.answers[questionId]
      );
      
      if (studentsWithAnswers.length < 2) continue;
      
      // Compare each student with others for this question
      for (const student of studentsWithAnswers) {
        const results = await this.analyzeStudent(student, studentsWithAnswers, questionId);
        allResults.push(...results);
      }
    }
    
    // Detect suspicious clusters
    const clusters = this.detectClusters(allResults);
    
    // Generate summary statistics
    const summary = {
      exam_id: examId,
      total_students: allStudentAnswers.length,
      total_comparisons: allResults.length,
      flagged_cases: allResults.filter(r => r.flag_level !== 'None').length,
      high_risk: allResults.filter(r => r.flag_level === 'High').length,
      medium_risk: allResults.filter(r => r.flag_level === 'Medium').length,
      low_risk: allResults.filter(r => r.flag_level === 'Low').length,
      suspicious_clusters: clusters.length,
      analysis_timestamp: new Date().toISOString()
    };
    
    console.log(`✅ Plagiarism analysis complete: ${summary.flagged_cases} cases flagged`);
    
    return {
      summary,
      results: allResults,
      clusters,
      recommendations: this.generateRecommendations(summary, allResults)
    };
  }

  // Generate recommendations for teachers
  generateRecommendations(summary, results) {
    const recommendations = [];
    
    if (summary.high_risk > 0) {
      recommendations.push({
        priority: 'High',
        message: `${summary.high_risk} cases require immediate review for potential academic dishonesty`,
        action: 'Review high-risk cases first'
      });
    }
    
    if (summary.suspicious_clusters > 0) {
      recommendations.push({
        priority: 'High',
        message: `${summary.suspicious_clusters} suspicious clusters detected - possible organized cheating`,
        action: 'Investigate student groups and seating arrangements'
      });
    }
    
    const avgSimilarity = results.length > 0 
      ? results.reduce((sum, r) => sum + r.similarity_score, 0) / results.length 
      : 0;
    
    if (avgSimilarity > 0.7) {
      recommendations.push({
        priority: 'Medium',
        message: 'High overall similarity detected - consider exam security measures',
        action: 'Review exam conditions and question design'
      });
    }
    
    return recommendations;
  }
}

export default PlagiarismDetector;