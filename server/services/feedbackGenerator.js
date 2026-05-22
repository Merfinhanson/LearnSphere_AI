// Personalized Feedback Generator Service
// Generates unique feedback and analysis for each student based on their performance

// Helper: normalize a score value (accepts 0-1 or 0-100) to 0-1 range
const normalizeScore = (v, fallback = 0.5) => {
  if (v === null || v === undefined || isNaN(v)) return fallback;
  const num = Number(v);
  if (num > 1) return Math.max(0, Math.min(1, num / 100));
  return Math.max(0, Math.min(1, num));
};

// Helper: get normalized detailed score for a question (uses _normDetailed if present)
const getNorm = (q, key, fallback = 0.5) => {
  if (!q) return fallback;
  if (q._normDetailed && typeof q._normDetailed[key] === 'number') return normalizeScore(q._normDetailed[key], fallback);
  return normalizeScore(q.detailedScores?.[key], fallback);
};

/**
 * Generate personalized feedback for a student based on their evaluation results
 * @param {Object} result - The evaluation result object
 * @param {Object} studentProfile - Student's profile and performance history
 * @returns {Object} - Personalized feedback object
 */
export const generatePersonalizedFeedback = (result, studentProfile = {}) => {
  const { 
    obtainedMarks, 
    totalMarks, 
    percentage, 
    questionWiseData = [], 
    overallMistakes = [], 
    overallSuggestions = [],
    subject 
  } = result;

  // Performance categorization
  const performanceLevel = getPerformanceLevel(percentage);
  // Normalize detailed scores for analysis (accept either 0-1 or 0-100 inputs)
  const normalizeScore = (v, fallback = 0.5) => {
    if (v === null || v === undefined || isNaN(v)) return fallback;
    const num = Number(v);
    if (num > 1) return Math.max(0, Math.min(1, num / 100));
    return Math.max(0, Math.min(1, num));
  };

  const normalizedQuestions = (questionWiseData || []).map(q => ({
    ...q,
    _normDetailed: {
      completeness: normalizeScore(q.detailedScores?.completeness, 0.5),
      correctness: normalizeScore(q.detailedScores?.correctness, 0.5),
      clarity: normalizeScore(q.detailedScores?.clarity, 0.5),
      depth: normalizeScore(q.detailedScores?.depth, 0.5),
    }
  }));

  const strengths = identifyStrengths(normalizedQuestions);
  const weaknesses = identifyWeaknesses(normalizedQuestions);
  const improvementAreas = generateImprovementAreas(normalizedQuestions, subject);
  
  // Generate personalized messages
  const encouragementMessage = generateEncouragementMessage(performanceLevel, studentProfile);
  const specificFeedback = generateSpecificFeedback(normalizedQuestions, subject);
  const nextSteps = generateNextSteps(weaknesses, subject, performanceLevel);
  const studyPlan = generateStudyPlan(weaknesses, strengths, subject);

  return {
    performanceLevel,
    encouragementMessage,
    strengths,
    weaknesses,
    improvementAreas,
    specificFeedback,
    nextSteps,
    studyPlan,
    overallAnalysis: {
      conceptualUnderstanding: analyzeConceptualUnderstanding(questionWiseData),
      applicationSkills: analyzeApplicationSkills(questionWiseData),
      presentationQuality: analyzePresentationQuality(questionWiseData),
      timeManagement: analyzeTimeManagement(questionWiseData, totalMarks),
    },
    recommendations: generateRecommendations(percentage, weaknesses, subject),
    motivationalQuote: getMotivationalQuote(performanceLevel),
  };
};

/**
 * Categorize performance level based on percentage
 */
const getPerformanceLevel = (percentage) => {
  if (percentage >= 90) return { level: 'Outstanding', color: '#10b981', emoji: '🏆' };
  if (percentage >= 80) return { level: 'Excellent', color: '#6366f1', emoji: '⭐' };
  if (percentage >= 70) return { level: 'Good', color: '#f59e0b', emoji: '👍' };
  if (percentage >= 60) return { level: 'Satisfactory', color: '#f97316', emoji: '📈' };
  if (percentage >= 50) return { level: 'Needs Improvement', color: '#ef4444', emoji: '📚' };
  return { level: 'Requires Attention', color: '#dc2626', emoji: '💪' };
};

/**
 * Identify student's strengths based on question performance
 */
const identifyStrengths = (questionWiseData) => {
  const strengths = [];
  
  questionWiseData.forEach(q => {
    const scorePercentage = (q.marks / q.totalMarks) * 100;
    if (scorePercentage >= 80) {
      if (getNorm(q, 'completeness') >= 0.8) {
        strengths.push(`Complete understanding of Question ${q.questionNumber} concepts`);
      }
      if (getNorm(q, 'correctness') >= 0.8) {
        strengths.push(`Accurate problem-solving in Question ${q.questionNumber}`);
      }
      if (getNorm(q, 'clarity') >= 0.8) {
        strengths.push(`Clear presentation in Question ${q.questionNumber}`);
      }
      if (q.diagramAnalysis && q.diagramAnalysis.completeness >= 80) {
        strengths.push(`Excellent diagram skills in Question ${q.questionNumber}`);
      }
    }
  });

  // Remove duplicates and limit to top 5
  return [...new Set(strengths)].slice(0, 5);
};

/**
 * Identify areas needing improvement
 */
const identifyWeaknesses = (questionWiseData) => {
  const weaknesses = [];
  
  questionWiseData.forEach(q => {
    const scorePercentage = (q.marks / q.totalMarks) * 100;
    if (scorePercentage < 60) {
      if (getNorm(q, 'completeness') < 0.6) {
        weaknesses.push({
          area: `Question ${q.questionNumber} - Incomplete answers`,
          severity: scorePercentage < 30 ? 'high' : 'medium',
          suggestion: 'Focus on covering all parts of the question'
        });
      }
      if (getNorm(q, 'correctness') < 0.6) {
        weaknesses.push({
          area: `Question ${q.questionNumber} - Conceptual errors`,
          severity: scorePercentage < 30 ? 'high' : 'medium',
          suggestion: 'Review fundamental concepts and practice similar problems'
        });
      }
      if (q.diagramAnalysis && q.diagramAnalysis.completeness < 60) {
        weaknesses.push({
          area: `Question ${q.questionNumber} - Diagram skills`,
          severity: 'medium',
          suggestion: 'Practice drawing and labeling diagrams accurately'
        });
      }
    }
  });

  return weaknesses.slice(0, 5);
};

/**
 * Generate subject-specific improvement areas
 */
const generateImprovementAreas = (questionWiseData, subject) => {
  const subjectSpecific = {
    'Mathematics': ['Problem-solving techniques', 'Formula application', 'Step-by-step solutions'],
    'Physics': ['Concept application', 'Formula derivation', 'Numerical problem solving'],
    'Chemistry': ['Chemical equations', 'Reaction mechanisms', 'Molecular structures'],
    'Biology': ['Diagram labeling', 'Process explanation', 'Classification systems'],
    'Computer Science': ['Algorithm design', 'Code implementation', 'System analysis'],
    'English': ['Grammar usage', 'Vocabulary enhancement', 'Essay structure'],
  };

  const areas = subjectSpecific[subject] || ['Conceptual understanding', 'Application skills', 'Presentation quality'];
  
  // Analyze which areas need most improvement based on performance
  const lowPerformingQuestions = questionWiseData.filter(q => (q.marks / q.totalMarks) < 0.6);
  
  if (lowPerformingQuestions.length > 0) {
    return areas.slice(0, 3);
  }
  
  return areas.slice(0, 2);
};

/**
 * Generate encouraging message based on performance
 */
const generateEncouragementMessage = (performanceLevel, studentProfile) => {
  const messages = {
    'Outstanding': [
      "Exceptional work! You've demonstrated mastery of the subject matter.",
      "Brilliant performance! Your dedication to learning truly shows.",
      "Outstanding achievement! You're setting a great example for others."
    ],
    'Excellent': [
      "Great job! You've shown strong understanding and application skills.",
      "Excellent work! Your consistent effort is paying off beautifully.",
      "Well done! You're demonstrating solid mastery of the concepts."
    ],
    'Good': [
      "Good effort! You're on the right track with room for growth.",
      "Nice work! Your understanding is developing well.",
      "Good progress! Keep building on this solid foundation."
    ],
    'Satisfactory': [
      "You're making progress! Focus on strengthening your weak areas.",
      "Decent effort! With more practice, you can achieve better results.",
      "Keep working! Your improvement journey is just beginning."
    ],
    'Needs Improvement': [
      "Don't give up! Every expert was once a beginner.",
      "Keep trying! Consistent practice will lead to improvement.",
      "Stay motivated! Focus on understanding concepts step by step."
    ],
    'Requires Attention': [
      "Remember, every challenge is an opportunity to grow stronger.",
      "Don't lose hope! Seek help and practice regularly to improve.",
      "Believe in yourself! With dedication, you can overcome any difficulty."
    ]
  };

  const levelMessages = messages[performanceLevel.level] || messages['Satisfactory'];
  return levelMessages[Math.floor(Math.random() * levelMessages.length)];
};

/**
 * Generate specific feedback for each question
 */
const generateSpecificFeedback = (questionWiseData, subject) => {
  return questionWiseData.map(q => {
    const scorePercentage = (q.marks / q.totalMarks) * 100;
    let feedback = `Question ${q.questionNumber}: `;
    
    if (scorePercentage >= 80) {
      feedback += "Excellent work! ";
    } else if (scorePercentage >= 60) {
      feedback += "Good attempt! ";
    } else {
      feedback += "Needs improvement. ";
    }

    // Add specific feedback based on normalized detailed scores
    if (q._normDetailed || q.detailedScores) {
      if (getNorm(q, 'completeness') < 0.6) {
        feedback += "Ensure you address all parts of the question. ";
      }
      if (getNorm(q, 'correctness') < 0.6) {
        feedback += "Review the concepts and check your understanding. ";
      }
      if (getNorm(q, 'clarity') < 0.6) {
        feedback += "Work on presenting your answers more clearly. ";
      }
    }

    // Add diagram-specific feedback
    if (q.diagramAnalysis) {
      if (q.diagramAnalysis.completeness < 60) {
        feedback += "Your diagram needs more detail and accuracy. ";
      } else if (q.diagramAnalysis.completeness >= 80) {
        feedback += "Great diagram work! ";
      }
    }

    return {
      questionNumber: q.questionNumber,
      score: `${q.marks}/${q.totalMarks}`,
      percentage: Math.round(scorePercentage),
      feedback: feedback.trim(),
      suggestions: q.suggestions || []
    };
  });
};

/**
 * Generate next steps for improvement
 */
const generateNextSteps = (weaknesses, subject, performanceLevel) => {
  const steps = [];
  
  if (weaknesses.length > 0) {
    steps.push("📚 Review the concepts where you lost marks");
    steps.push("✍️ Practice similar questions to strengthen weak areas");
    steps.push("🤝 Seek help from teachers or peers for difficult topics");
  }
  
  if (performanceLevel.level === 'Outstanding' || performanceLevel.level === 'Excellent') {
    steps.push("🎯 Challenge yourself with advanced problems");
    steps.push("👥 Help classmates to reinforce your own learning");
  } else {
    steps.push("📖 Focus on understanding fundamental concepts");
    steps.push("⏰ Allocate more study time to this subject");
  }
  
  steps.push("📝 Take regular practice tests to track progress");
  
  return steps.slice(0, 5);
};

/**
 * Generate personalized study plan
 */
const generateStudyPlan = (weaknesses, strengths, subject) => {
  const plan = {
    immediate: [],
    shortTerm: [],
    longTerm: []
  };

  // Immediate actions (next 1-2 days)
  if (weaknesses.length > 0) {
    plan.immediate.push("Review incorrect answers and understand mistakes");
    plan.immediate.push("Make notes of key concepts that need clarification");
  } else {
    plan.immediate.push("Review and consolidate your strong performance");
  }

  // Short-term goals (next 1-2 weeks)
  plan.shortTerm.push("Practice 2-3 similar question papers");
  plan.shortTerm.push("Focus extra time on identified weak areas");
  if (strengths.length > 0) {
    plan.shortTerm.push("Build on your strengths with advanced problems");
  }

  // Long-term goals (next month)
  plan.longTerm.push("Develop a consistent study routine");
  plan.longTerm.push("Track your progress with regular assessments");
  plan.longTerm.push("Aim for improvement in your next evaluation");

  return plan;
};

/**
 * Analyze different aspects of performance
 */
const analyzeConceptualUnderstanding = (questionWiseData) => {
  const avgCorrectness = questionWiseData.reduce((sum, q) => 
    sum + (q.detailedScores?.correctness || 0.5), 0) / questionWiseData.length;
  
    return {
      score: Math.round(avgCorrectness * 100),
      level: avgCorrectness >= 0.8 ? 'Strong' : avgCorrectness >= 0.6 ? 'Good' : 'Needs Work',
      feedback: avgCorrectness >= 0.8 ?
        'You have a solid grasp of the concepts' :
        'Focus on strengthening your conceptual foundation'
    };
};

const analyzeApplicationSkills = (questionWiseData) => {
  const avgDepth = questionWiseData.reduce((sum, q) => 
    sum + (q.detailedScores?.depth || 0.5), 0) / questionWiseData.length;
  
  return {
    score: Math.round(avgDepth * 100),
    level: avgDepth >= 0.8 ? 'Strong' : avgDepth >= 0.6 ? 'Good' : 'Needs Work',
    feedback: avgDepth >= 0.8 ? 
      'You apply concepts well to solve problems' : 
      'Practice applying concepts to different problem types'
  };
};

const analyzePresentationQuality = (questionWiseData) => {
  const avgClarity = questionWiseData.reduce((sum, q) => 
    sum + (q.detailedScores?.clarity || 0.5), 0) / questionWiseData.length;
  
  return {
    score: Math.round(avgClarity * 100),
    level: avgClarity >= 0.8 ? 'Strong' : avgClarity >= 0.6 ? 'Good' : 'Needs Work',
    feedback: avgClarity >= 0.8 ? 
      'Your answers are well-organized and clear' : 
      'Work on organizing and presenting your answers more clearly'
  };
};

const analyzeTimeManagement = (questionWiseData, totalMarks) => {
  // Estimate based on completeness scores
  const avgCompleteness = questionWiseData.reduce((sum, q) => 
    sum + (q.detailedScores?.completeness || 0.5), 0) / questionWiseData.length;
  
  return {
    score: Math.round(avgCompleteness * 100),
    level: avgCompleteness >= 0.8 ? 'Good' : avgCompleteness >= 0.6 ? 'Fair' : 'Poor',
    feedback: avgCompleteness >= 0.8 ? 
      'You managed your time well during the exam' : 
      'Practice completing answers within time limits'
  };
};

/**
 * Generate actionable recommendations
 */
const generateRecommendations = (percentage, weaknesses, subject) => {
  const recommendations = [];
  
  if (percentage < 60) {
    recommendations.push({
      priority: 'high',
      action: 'Schedule extra study sessions',
      description: 'Dedicate 1-2 hours daily to this subject'
    });
    recommendations.push({
      priority: 'high',
      action: 'Seek additional help',
      description: 'Consider tutoring or study groups'
    });
  }
  
  if (weaknesses.length > 2) {
    recommendations.push({
      priority: 'medium',
      action: 'Focus on weak areas',
      description: 'Prioritize topics where you scored below 60%'
    });
  }
  
  recommendations.push({
    priority: 'medium',
    action: 'Practice regularly',
    description: 'Solve practice questions daily'
  });
  
  recommendations.push({
    priority: 'low',
    action: 'Track progress',
    description: 'Keep a study journal to monitor improvement'
  });
  
  return recommendations;
};

/**
 * Get motivational quote based on performance
 */
const getMotivationalQuote = (performanceLevel) => {
  const quotes = {
    'Outstanding': [
      "Excellence is not a skill, it's an attitude. - Ralph Marston",
      "Success is the sum of small efforts repeated day in and day out. - Robert Collier"
    ],
    'Excellent': [
      "The expert in anything was once a beginner. - Helen Hayes",
      "Success is not final, failure is not fatal: it is the courage to continue that counts. - Winston Churchill"
    ],
    'Good': [
      "Progress, not perfection, is the goal. - Unknown",
      "Every accomplishment starts with the decision to try. - John F. Kennedy"
    ],
    'Satisfactory': [
      "It does not matter how slowly you go as long as you do not stop. - Confucius",
      "The only impossible journey is the one you never begin. - Tony Robbins"
    ],
    'Needs Improvement': [
      "Believe you can and you're halfway there. - Theodore Roosevelt",
      "Success is not how high you have climbed, but how you make a positive difference to the world. - Roy T. Bennett"
    ],
    'Requires Attention': [
      "Don't watch the clock; do what it does. Keep going. - Sam Levenson",
      "The difference between ordinary and extraordinary is that little extra. - Jimmy Johnson"
    ]
  };
  
  const levelQuotes = quotes[performanceLevel.level] || quotes['Satisfactory'];
  return levelQuotes[Math.floor(Math.random() * levelQuotes.length)];
};

export default {
  generatePersonalizedFeedback,
  getPerformanceLevel,
  identifyStrengths,
  identifyWeaknesses
};