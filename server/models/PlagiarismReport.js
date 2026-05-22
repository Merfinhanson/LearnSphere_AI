// Plagiarism Report Database Model
import mongoose from 'mongoose';

const plagiarismResultSchema = new mongoose.Schema({
  student_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  matched_with: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  matched_with_name: String,
  question_id: {
    type: String,
    required: true
  },
  similarity_score: {
    type: Number,
    required: true,
    min: 0,
    max: 1
  },
  flag_level: {
    type: String,
    enum: ['None', 'Low', 'Medium', 'High'],
    required: true
  },
  matched_segments: [String],
  explanation: String,
  details: {
    ngramSimilarity: Number,
    fingerprintSimilarity: Number,
    levenshteinSimilarity: Number,
    lengthA: Number,
    lengthB: Number
  },
  reviewed: {
    type: Boolean,
    default: false
  },
  reviewer_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  review_notes: String,
  review_decision: {
    type: String,
    enum: ['No Action', 'Warning', 'Investigation', 'Penalty']
  }
}, {
  timestamps: true
});

const clusterSchema = new mongoose.Schema({
  cluster_id: {
    type: String,
    required: true
  },
  question_id: {
    type: String,
    required: true
  },
  student_count: {
    type: Number,
    required: true
  },
  students: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  average_similarity: {
    type: Number,
    required: true
  },
  flag_level: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    required: true
  },
  explanation: String,
  investigated: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

const plagiarismReportSchema = new mongoose.Schema({
  exam_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Evaluation',
    required: true
  },
  teacher_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  subject: String,
  summary: {
    total_students: Number,
    total_comparisons: Number,
    flagged_cases: Number,
    high_risk: Number,
    medium_risk: Number,
    low_risk: Number,
    suspicious_clusters: Number,
    analysis_timestamp: Date
  },
  results: [plagiarismResultSchema],
  clusters: [clusterSchema],
  recommendations: [{
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High']
    },
    message: String,
    action: String
  }],
  status: {
    type: String,
    enum: ['Pending', 'In Review', 'Completed'],
    default: 'Pending'
  },
  alerts_sent: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for performance
plagiarismReportSchema.index({ exam_id: 1 });
plagiarismReportSchema.index({ teacher_id: 1 });
plagiarismReportSchema.index({ 'results.student_id': 1 });
plagiarismReportSchema.index({ 'results.flag_level': 1 });
plagiarismReportSchema.index({ status: 1 });

// Methods
plagiarismReportSchema.methods.getHighRiskCases = function() {
  return this.results.filter(result => result.flag_level === 'High');
};

plagiarismReportSchema.methods.getUnreviewedCases = function() {
  return this.results.filter(result => !result.reviewed && result.flag_level !== 'None');
};

plagiarismReportSchema.methods.markAsReviewed = function(resultId, reviewerId, decision, notes) {
  const result = this.results.id(resultId);
  if (result) {
    result.reviewed = true;
    result.reviewer_id = reviewerId;
    result.review_decision = decision;
    result.review_notes = notes;
  }
  return this.save();
};

// Static methods
plagiarismReportSchema.statics.findByExam = function(examId) {
  return this.findOne({ exam_id: examId });
};

plagiarismReportSchema.statics.findByTeacher = function(teacherId) {
  return this.find({ teacher_id: teacherId }).sort({ createdAt: -1 });
};

plagiarismReportSchema.statics.getPendingReports = function() {
  return this.find({ status: 'Pending' }).sort({ createdAt: -1 });
};

const PlagiarismReport = mongoose.model('PlagiarismReport', plagiarismReportSchema);

export default PlagiarismReport;