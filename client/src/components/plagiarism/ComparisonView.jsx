// Student Comparison View Component
import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Users, 
  AlertTriangle, 
  CheckCircle, 
  FileText,
  Eye,
  Download
} from 'lucide-react';
import { Card } from '../ui';

const ComparisonView = ({ student1Id, student2Id, examId, onBack }) => {
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedQuestion, setSelectedQuestion] = useState(null);

  useEffect(() => {
    if (student1Id && student2Id && examId) {
      fetchComparison();
    }
  }, [student1Id, student2Id, examId]);

  const fetchComparison = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/plagiarism/compare/${student1Id}/${student2Id}/${examId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      const data = await response.json();
      
      if (data.success) {
        setComparison(data.data);
      } else {
        console.error('Failed to fetch comparison:', data.message);
      }
    } catch (error) {
      console.error('Error fetching comparison:', error);
    } finally {
      setLoading(false);
    }
  };

  const getFlagLevelColor = (level) => {
    switch (level) {
      case 'High': return 'text-red-400 bg-red-500/15 border-red-500/30';
      case 'Medium': return 'text-yellow-400 bg-yellow-500/15 border-yellow-500/30';
      case 'Low': return 'text-blue-400 bg-blue-500/15 border-blue-500/30';
      default: return 'text-slate-400 bg-slate-500/15 border-slate-500/30';
    }
  };

  const getSimilarityBarColor = (score) => {
    if (score >= 0.9) return 'bg-red-500';
    if (score >= 0.75) return 'bg-yellow-500';
    if (score >= 0.6) return 'bg-blue-500';
    return 'bg-green-500';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!comparison) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={onBack}
            className="flex items-center text-blue-600 hover:text-blue-800 mb-6"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </button>
          <div className="text-center py-12">
            <AlertTriangle className="mx-auto h-12 w-12 text-red-400" />
            <h3 className="mt-2 text-lg font-medium text-gray-900">Comparison Failed</h3>
            <p className="mt-1 text-sm text-gray-500">
              Could not load comparison data for the selected students.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={onBack}
            className="flex items-center text-blue-600 hover:text-blue-800 mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </button>
          
          <div className="glass rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  Student Comparison Analysis
                </h1>
                <p className="text-gray-600">
                  Detailed similarity analysis between two students
                </p>
              </div>
              
              <div className="text-right">
                <div className="text-3xl font-bold text-gray-900">
                  {Math.round(comparison.overall_similarity * 100)}%
                </div>
                <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getFlagLevelColor(comparison.overall_flag_level)}`}>
                  {comparison.overall_flag_level} Risk
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Student Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center mb-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-medium text-gray-900">Student A</h3>
                <p className="text-sm text-gray-600">Primary Comparison Subject</p>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Name:</span>
                <span className="font-medium">{comparison.student1.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Roll Number:</span>
                <span className="font-medium">{comparison.student1.rollNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Email:</span>
                <span className="font-medium text-sm">{comparison.student1.email}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center mb-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <Users className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-medium text-gray-900">Student B</h3>
                <p className="text-sm text-gray-600">Comparison Target</p>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Name:</span>
                <span className="font-medium">{comparison.student2.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Roll Number:</span>
                <span className="font-medium">{comparison.student2.rollNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Email:</span>
                <span className="font-medium text-sm">{comparison.student2.email}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Overall Similarity Visualization */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Overall Similarity Score</h3>
          
          <div className="relative">
            <div className="flex mb-2">
              <div className="text-sm font-medium text-gray-700 min-w-0 flex-1">
                Similarity Percentage
              </div>
              <div className="text-sm font-medium text-gray-900">
                {Math.round(comparison.overall_similarity * 100)}%
              </div>
            </div>
            
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div
                className={`h-4 rounded-full transition-all duration-300 ${getSimilarityBarColor(comparison.overall_similarity)}`}
                style={{ width: `${comparison.overall_similarity * 100}%` }}
              ></div>
            </div>
            
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>0%</span>
              <span>25%</span>
              <span>50%</span>
              <span>75%</span>
              <span>100%</span>
            </div>
          </div>
        </div>

        {/* Question-wise Comparison */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Question-wise Analysis</h3>
            <p className="text-sm text-gray-600 mt-1">
              Detailed comparison for each question in the exam
            </p>
          </div>
          
          <div className="divide-y divide-gray-200">
            {comparison.question_comparisons?.map((question, index) => (
              <div key={index} className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="text-md font-medium text-gray-900">
                      Question {question.question_id}
                    </h4>
                    <p className="text-sm text-gray-600 mt-1">
                      {question.explanation}
                    </p>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-xl font-bold text-gray-900">
                      {Math.round(question.similarity_score * 100)}%
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getFlagLevelColor(question.flag_level)}`}>
                      {question.flag_level}
                    </span>
                  </div>
                </div>

                {/* Similarity Bar */}
                <div className="mb-4">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${getSimilarityBarColor(question.similarity_score)}`}
                      style={{ width: `${question.similarity_score * 100}%` }}
                    ></div>
                  </div>
                </div>

                {/* Matching Segments */}
                {question.matched_segments && question.matched_segments.length > 0 && (
                  <div className="mb-4">
                    <h5 className="text-sm font-medium text-gray-900 mb-2">
                      Matching Text Segments:
                    </h5>
                    <div className="space-y-2">
                      {question.matched_segments.slice(0, 3).map((segment, idx) => (
                        <div key={idx} className="bg-yellow-50 border-l-4 border-yellow-400 p-3">
                          <p className="text-sm text-gray-700">"{segment}"</p>
                        </div>
                      ))}
                      {question.matched_segments.length > 3 && (
                        <p className="text-xs text-gray-500">
                          +{question.matched_segments.length - 3} more matching segments
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Detailed Metrics */}
                {question.details && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">N-gram Similarity:</span>
                      <div className="font-medium">{Math.round((question.details.ngramSimilarity || 0) * 100)}%</div>
                    </div>
                    <div>
                      <span className="text-gray-600">Fingerprint Match:</span>
                      <div className="font-medium">{Math.round((question.details.fingerprintSimilarity || 0) * 100)}%</div>
                    </div>
                    <div>
                      <span className="text-gray-600">Text Similarity:</span>
                      <div className="font-medium">{Math.round((question.details.levenshteinSimilarity || 0) * 100)}%</div>
                    </div>
                    <div>
                      <span className="text-gray-600">Length Ratio:</span>
                      <div className="font-medium">
                        {question.details.lengthA && question.details.lengthB 
                          ? Math.round((Math.min(question.details.lengthA, question.details.lengthB) / Math.max(question.details.lengthA, question.details.lengthB)) * 100)
                          : 0}%
                      </div>
                    </div>
                  </div>
                )}

                {/* View Details Button */}
                <div className="mt-4">
                  <button
                    onClick={() => setSelectedQuestion(selectedQuestion === index ? null : index)}
                    className="flex items-center text-blue-600 hover:text-blue-800 text-sm"
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    {selectedQuestion === index ? 'Hide Details' : 'View Details'}
                  </button>
                </div>

                {/* Expanded Details */}
                {selectedQuestion === index && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                    <h6 className="font-medium text-gray-900 mb-2">Detailed Analysis:</h6>
                    <div className="text-sm text-gray-700 space-y-2">
                      <p><strong>Analysis Method:</strong> Multi-metric similarity detection</p>
                      <p><strong>Confidence Level:</strong> High</p>
                      <p><strong>Detection Algorithms:</strong> N-gram analysis, Text fingerprinting, Levenshtein distance</p>
                      {question.details && (
                        <>
                          <p><strong>Student A Answer Length:</strong> {question.details.lengthA} words</p>
                          <p><strong>Student B Answer Length:</strong> {question.details.lengthB} words</p>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
          
          {(!comparison.question_comparisons || comparison.question_comparisons.length === 0) && (
            <div className="text-center py-12">
              <FileText className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No question comparisons available</h3>
              <p className="mt-1 text-sm text-gray-500">
                No common questions found between the two students.
              </p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex justify-center space-x-4">
          <button
            onClick={() => window.print()}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </button>
          
          <button
            onClick={onBack}
            className="flex items-center px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default ComparisonView;