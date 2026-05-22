import mongoose from 'mongoose';

const questionDataSchema = new mongoose.Schema(
  {
    questionNumber: { type: Number, required: true },
    questionText:   { type: String, default: '' },
    correctPoints:  { type: Number, default: 0 },
    missingPoints:  { type: Number, default: 0 },
    marks:          { type: Number, required: true },
    totalMarks:     { type: Number, required: true },
    confidence:     { type: Number, default: 0.5 },
    language:       { type: String, default: 'english' },
    section:        { type: String, default: null },
    mistakes:    [{ type: String }],
    suggestions: [{ type: String }],
    detailedScores: {
      completeness: { type: Number, default: 0 },
      correctness:  { type: Number, default: 0 },
      clarity:      { type: Number, default: 0 },
      depth:        { type: Number, default: 0 },
    },
    diagramAnalysis: {
      type: { type: String },
      completeness: { type: Number },
      accuracy: { type: Number },
      labeling: { type: Number },
      structure: { type: Number },
      marks: { type: Number },
      feedback: [{ type: String }],
      suggestions: [{ type: String }],
      elements: { type: Number, default: 0 }
    },
  },
  { _id: false },
);

const personalizedFeedbackSchema = new mongoose.Schema(
  {
    performanceLevel: {
      level: { type: String },
      color: { type: String },
      emoji: { type: String }
    },
    encouragementMessage: { type: String },
    strengths: [{ type: String }],
    weaknesses: [{
      area: { type: String },
      severity: { type: String },
      suggestion: { type: String }
    }],
    improvementAreas: [{ type: String }],
    specificFeedback: [{
      questionNumber: { type: Number },
      score: { type: String },
      percentage: { type: Number },
      feedback: { type: String },
      suggestions: [{ type: String }]
    }],
    nextSteps: [{ type: String }],
    studyPlan: {
      immediate: [{ type: String }],
      shortTerm: [{ type: String }],
      longTerm: [{ type: String }]
    },
    overallAnalysis: {
      conceptualUnderstanding: {
        score: { type: Number },
        level: { type: String },
        feedback: { type: String }
      },
      applicationSkills: {
        score: { type: Number },
        level: { type: String },
        feedback: { type: String }
      },
      presentationQuality: {
        score: { type: Number },
        level: { type: String },
        feedback: { type: String }
      },
      timeManagement: {
        score: { type: Number },
        level: { type: String },
        feedback: { type: String }
      }
    },
    recommendations: [{
      priority: { type: String },
      action: { type: String },
      description: { type: String }
    }],
    motivationalQuote: { type: String }
  },
  { _id: false }
);

const resultSchema = new mongoose.Schema(
  {
    evaluationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Evaluation',
      required: true,
      unique: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    teacherId: {
      type: mongoose.Schema.Types.Mixed, // allow string IDs for mock users
      ref: 'User',
    },
    subject: {
      type: String,
      required: true,
    },
    totalMarks: {
      type: Number,
      required: true,
    },
    obtainedMarks: {
      type: Number,
      required: true,
    },
    percentage: {
      type: Number,
      required: true,
    },
    questionWiseData: [questionDataSchema],
    overallMistakes: [
      {
        type: String,
      },
    ],
    overallSuggestions: [
      {
        type: String,
      },
    ],
    confidence: {
      type: Number,
      min: 0,
      max: 1,
      default: 0.85,
    },
    language: {
      type: String,
      default: 'english',
    },
    questionPaperAnalysis: {
      totalMarks: { type: Number },
      questionCount: { type: Number },
      sectionCount: { type: Number },
      sections: [{ 
        name: String, 
        title: String, 
        totalMarks: Number 
      }],
    },
    markingSchemeAnalysis: {
      questionsWithRubrics: { type: Number, default: 0 },
    },
    // New personalized feedback field
    personalizedFeedback: personalizedFeedbackSchema,
  },
  {
    timestamps: true,
  },
);

export default mongoose.model('Result', resultSchema);
