// Utility functions for safe number handling

/**
 * Ensures a value is a valid number, not NaN or Infinity
 * @param {any} value - The value to validate
 * @param {number} fallback - The fallback value if invalid (default: 0)
 * @returns {number} A valid number
 */
export const ensureValidNumber = (value, fallback = 0) => {
  if (value === null || value === undefined || typeof value !== 'number' || isNaN(value) || !isFinite(value)) {
    return fallback;
  }
  return value;
};

/**
 * Safely rounds a number, returning fallback if invalid
 * @param {any} value - The value to round
 * @param {number} fallback - The fallback value if invalid (default: 0)
 * @returns {number} A rounded valid number
 */
export const safeRound = (value, fallback = 0) => {
  const validated = ensureValidNumber(value, fallback);
  return Math.round(validated);
};

/**
 * Safely formats a percentage, ensuring it's between 0-100
 * @param {any} value - The percentage value
 * @param {number} fallback - The fallback value if invalid (default: 0)
 * @returns {number} A valid percentage between 0-100
 */
export const safePercentage = (value, fallback = 0) => {
  const validated = ensureValidNumber(value, fallback);
  return Math.max(0, Math.min(100, Math.round(validated)));
};

/**
 * Sanitizes diagram analysis data to remove NaN values
 * @param {object} diagramAnalysis - The diagram analysis object
 * @returns {object} Sanitized diagram analysis
 */
export const sanitizeDiagramAnalysis = (diagramAnalysis) => {
  if (!diagramAnalysis) return null;
  
  return {
    ...diagramAnalysis,
    completeness: safePercentage(diagramAnalysis.completeness, 0),
    accuracy: safePercentage(diagramAnalysis.accuracy, 0),
    labeling: safePercentage(diagramAnalysis.labeling, 0),
    structure: safePercentage(diagramAnalysis.structure, 0),
    marks: ensureValidNumber(diagramAnalysis.marks, 0),
    elements: ensureValidNumber(diagramAnalysis.elements, 0),
    feedback: Array.isArray(diagramAnalysis.feedback) ? diagramAnalysis.feedback : [],
    suggestions: Array.isArray(diagramAnalysis.suggestions) ? diagramAnalysis.suggestions : []
  };
};

/**
 * Sanitizes question data to ensure all numeric values are valid
 * @param {object} question - The question object
 * @returns {object} Sanitized question
 */
export const sanitizeQuestionData = (question) => {
  if (!question) return null;
  
  const sanitized = {
    ...question,
    marks: ensureValidNumber(question.marks, 0),
    totalMarks: ensureValidNumber(question.totalMarks, 0),
    correctPoints: ensureValidNumber(question.correctPoints, 0),
    missingPoints: ensureValidNumber(question.missingPoints, 0),
    confidence: ensureValidNumber(question.confidence, 0.5)
  };
  
  // Sanitize diagram analysis if present
  if (question.diagramAnalysis) {
    sanitized.diagramAnalysis = sanitizeDiagramAnalysis(question.diagramAnalysis);
  }
  
  // Sanitize detailed scores if present
  if (question.detailedScores) {
    sanitized.detailedScores = {
      completeness: safePercentage(question.detailedScores.completeness, 0),
      correctness: safePercentage(question.detailedScores.correctness, 0),
      clarity: safePercentage(question.detailedScores.clarity, 0),
      depth: safePercentage(question.detailedScores.depth, 0)
    };
  }
  
  return sanitized;
};

/**
 * Sanitizes result data to ensure all numeric values are valid
 * @param {object} result - The result object
 * @returns {object} Sanitized result
 */
export const sanitizeResultData = (result) => {
  if (!result) return null;
  
  const sanitized = {
    ...result,
    totalMarks: ensureValidNumber(result.totalMarks, 100),
    obtainedMarks: ensureValidNumber(result.obtainedMarks, 0),
    percentage: safePercentage(result.percentage, 0),
    confidence: ensureValidNumber(result.confidence, 0.5)
  };
  
  // Ensure obtained marks don't exceed total marks
  if (sanitized.obtainedMarks > sanitized.totalMarks) {
    console.warn(`Obtained marks (${sanitized.obtainedMarks}) exceed total marks (${sanitized.totalMarks}), capping...`);
    sanitized.obtainedMarks = sanitized.totalMarks;
    sanitized.percentage = 100;
  }
  
  // Sanitize question-wise data
  if (Array.isArray(result.questionWiseData)) {
    sanitized.questionWiseData = result.questionWiseData.map(sanitizeQuestionData);
  }
  
  return sanitized;
};
