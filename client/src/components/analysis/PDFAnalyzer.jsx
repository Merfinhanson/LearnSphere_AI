import React, { useState } from 'react';
import { Upload, FileText, Eye, Download, Trash2, AlertCircle, CheckCircle } from 'lucide-react';
import { Card } from '../ui';

const PDFAnalyzer = () => {
  const [file, setFile] = useState(null);
  const [analysisType, setAnalysisType] = useState('both');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setResult(null);
      setError(null);
    }
  };

  const analyzeDocument = async () => {
    if (!file) {
      setError('Please select a file first');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('analysisType', analysisType);

      const token = localStorage.getItem('token');
      const response = await fetch('/api/analysis/document', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setResult(data.data);
      } else {
        setError(data.message || 'Analysis failed');
      }
    } catch (err) {
      setError('Network error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const downloadAnalysis = () => {
    if (!result) return;

    const analysisReport = {
      fileName: result.metadata.fileName,
      analysisTime: result.metadata.analysisTime,
      textStats: result.analysis.textStats,
      questionPaper: result.analysis.questionPaper,
      markingScheme: result.analysis.markingScheme,
      extractedText: result.extractedText
    };

    const blob = new Blob([JSON.stringify(analysisReport, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analysis-${result.metadata.fileName}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const clearResults = () => {
    setFile(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="glass rounded-lg p-6">
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
          <FileText className="w-6 h-6 text-indigo-400" />
          PDF Analysis Tool
        </h2>

        {/* File Upload Section */}
        <div className="space-y-4">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <div className="space-y-2">
              <p className="text-gray-600">Upload a PDF, image, or text file to analyze</p>
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.gif,.txt"
                onChange={handleFileChange}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
            </div>
          </div>

          {file && (
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Selected:</strong> {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
              </p>
            </div>
          )}

          {/* Analysis Type Selection */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Analysis Type</label>
            <select
              value={analysisType}
              onChange={(e) => setAnalysisType(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="both">Both Question Paper & Marking Scheme</option>
              <option value="question-paper">Question Paper Only</option>
              <option value="marking-scheme">Marking Scheme Only</option>
              <option value="general">General Text Analysis</option>
            </select>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={analyzeDocument}
              disabled={!file || loading}
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Analyzing...
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4" />
                  Analyze Document
                </>
              )}
            </button>
            
            {result && (
              <>
                <button
                  onClick={downloadAnalysis}
                  className="bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download
                </button>
                <button
                  onClick={clearResults}
                  className="bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700 flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear
                </button>
              </>
            )}
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-md p-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Results Display */}
        {result && (
          <div className="mt-6 space-y-6">
            <div className="bg-green-50 border border-green-200 rounded-md p-4 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <p className="text-green-700">Analysis completed successfully!</p>
            </div>

            {/* Text Statistics */}
            {result.analysis.textStats && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-800 mb-3">Text Statistics</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Characters</p>
                    <p className="font-semibold">{result.analysis.textStats.characterCount.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Words</p>
                    <p className="font-semibold">{result.analysis.textStats.wordCount.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Lines</p>
                    <p className="font-semibold">{result.analysis.textStats.lineCount}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Language</p>
                    <p className="font-semibold capitalize">{result.analysis.textStats.language}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Question Paper Analysis */}
            {result.analysis.questionPaper && (
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-800 mb-3">Question Paper Analysis</h3>
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Total Marks</p>
                      <p className="font-semibold text-lg">{result.analysis.questionPaper.totalMarks}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Questions</p>
                      <p className="font-semibold text-lg">{result.analysis.questionPaper.questions.length}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Sections</p>
                      <p className="font-semibold text-lg">{result.analysis.questionPaper.sections.length}</p>
                    </div>
                  </div>

                  {result.analysis.questionPaper.questions.length > 0 && (
                    <div>
                      <h4 className="font-medium text-gray-700 mb-2">Questions Detected:</h4>
                      <div className="space-y-2 max-h-40 overflow-y-auto">
                        {result.analysis.questionPaper.questions.map((q, idx) => (
                          <div key={idx} className="bg-white p-2 rounded border text-sm">
                            <div className="flex justify-between items-start">
                              <span className="font-medium">Q{q.number}</span>
                              <span className="text-blue-600 font-semibold">{q.marks} marks</span>
                            </div>
                            <p className="text-gray-600 mt-1">{q.text.substring(0, 100)}...</p>
                            {q.section && <span className="text-xs bg-gray-200 px-2 py-1 rounded mt-1 inline-block">Section {q.section}</span>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Marking Scheme Analysis */}
            {result.analysis.markingScheme && (
              <div className="bg-purple-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-800 mb-3">Marking Scheme Analysis</h3>
                <div className="space-y-3">
                  <div className="text-sm">
                    <p className="text-gray-600">Questions with Rubrics: <span className="font-semibold">{Object.keys(result.analysis.markingScheme.questionRubrics).length}</span></p>
                    <p className="text-gray-600">General Guidelines: <span className="font-semibold">{result.analysis.markingScheme.generalGuidelines.length}</span></p>
                  </div>

                  {Object.keys(result.analysis.markingScheme.questionRubrics).length > 0 && (
                    <div>
                      <h4 className="font-medium text-gray-700 mb-2">Question Rubrics:</h4>
                      <div className="space-y-2 max-h-40 overflow-y-auto">
                        {Object.entries(result.analysis.markingScheme.questionRubrics).map(([qNum, rubric]) => (
                          <div key={qNum} className="bg-white p-2 rounded border text-sm">
                            <div className="flex justify-between items-center mb-1">
                              <span className="font-medium">Q{qNum}</span>
                              <span className="text-purple-600 font-semibold">{rubric.maxMarks} marks</span>
                            </div>
                            <p className="text-gray-600">Criteria: {rubric.criteria.length}</p>
                            <p className="text-gray-600">Keywords: {rubric.keywords.slice(0, 5).join(', ')}...</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Extracted Text Preview */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-semibold text-gray-800 mb-3">Extracted Text Preview</h3>
              <div className="bg-white p-3 rounded border text-sm font-mono max-h-40 overflow-y-auto">
                <pre className="whitespace-pre-wrap">{result.extractedText}</pre>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PDFAnalyzer;