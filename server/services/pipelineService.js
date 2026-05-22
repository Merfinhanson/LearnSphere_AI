// AI Pipeline Service - Orchestrates OCR, cleaning, splitting, and evaluation

import { extractTextFromFile } from './ocrService.js';
import { cleanText } from './textCleanService.js';
import { splitByQuestions } from './questionSplitter.js';
import { evaluateAnswers, calculateOverallConfidence } from './evaluationEngine.js';
import { analyzeQuestionPaper, analyzeMarkingScheme } from './advancedQuestionPaperAnalyzer.js';
import { generatePersonalizedFeedback } from './feedbackGenerator.js';
import Evaluation from '../models/Evaluation.js';
import Result from '../models/Result.js';
import User from '../models/User.js';

// Aggressive question splitting for cases where normal detection fails
const tryAggressiveSplitting = (text, expectedCount) => {
  console.log(`🔍 Trying aggressive splitting for ${expectedCount} expected questions...`);
  
  const lines = text.split('\n');
  const segments = [];
  let currentSegment = null;
  
  // Enhanced patterns to catch different question formats
  const patterns = [
    /^(\d+)[\s.):\-]/,                    // "1. " or "1) " or "1: " or "1-"
    /^Q\.?\s*(\d+)/i,                     // "Q1" or "Q.1"
    /^Question\s*(\d+)/i,                 // "Question 1"
    /^\s*(\d+)\s*$/,                      // Just a number on its own line
    /^[\s]*(\d+)[\s]*[\.)\-:]/,          // Number with various separators
    /^Answer\s+(?:to\s+)?(\d+)/i,        // "Answer to 1" or "Answer 1"
    /^Answer\s*[-:]\s*(\d+)/i,           // "Answer: 1" or "Answer - 1"
    /^\s*\((\d+)\)/,                      // "(1)"
    /^\s*\[(\d+)\]/,                      // "[1]"
    /^QUESTION\s+(\d+)/i,                // "QUESTION 1"
    /^Ques\.?\s+(\d+)/i,                 // "Ques. 1" or "Ques 1"
  ];
  
  const foundNumbers = new Set();
  
  lines.forEach((line, index) => {
    let questionNumber = null;
    
    // Try each pattern
    for (const pattern of patterns) {
      const match = line.match(pattern);
      if (match) {
        const num = parseInt(match[1]);
        // Accept reasonable question numbers (1..500). We'll trim to expectedCount later.
        if (num >= 1 && num <= 500 && !foundNumbers.has(num)) {
          questionNumber = num;
          break;
        }
      }
    }
    
    if (questionNumber) {
      // Save previous segment
      if (currentSegment && currentSegment.text.trim()) {
        segments.push(currentSegment);
      }
      
      foundNumbers.add(questionNumber);
      
      // Start new segment
      const lineContent = line.replace(/^.*?(\d+)[\s.):\-]*/, '').trim();
      currentSegment = {
        number: questionNumber,
        text: lineContent,
        expectedMarks: 20 // Default marks
      };
      
      console.log(`📝 Aggressive: Found Q${questionNumber} at line ${index + 1}`);
    } else if (currentSegment) {
      currentSegment.text += ` ${line}`.trim();
    }
  });
  
  // Add final segment
  if (currentSegment && currentSegment.text.trim()) {
    segments.push(currentSegment);
  }
  
  // If expectedCount provided, fill in missing questions up to expectedCount
  if (expectedCount && expectedCount > 0) {
    for (let i = 1; i <= expectedCount; i++) {
      if (!foundNumbers.has(i)) {
        segments.push({
          number: i,
          text: `No answer provided for question ${i}.`,
          expectedMarks: 20
        });
      }
    }
  }
  
  // Sort by question number
  segments.sort((a, b) => a.number - b.number);
  
  console.log(`📊 Aggressive splitting result: ${segments.length} segments found ${foundNumbers.size}/${expectedCount} questions`);
  return segments;
};

// Heuristic: scan text to detect highest question number present in an answer sheet
const detectHighestQuestionNumberInText = (text) => {
  if (!text) return 0;
  const patterns = [
    /(?:^|\n)\s*Q\.?\s*(\d+)[\s\).:-]/ig,
    /(?:^|\n)\s*Question\s+(\d+)[\s\).:-]/ig,
    /(?:^|\n)\s*(\d+)[\s\).:-]/g,
    /Answer\s*(?:to)?\s*(\d+)/ig
  ];
  let maxNum = 0;
  for (const p of patterns) {
    let m;
    while ((m = p.exec(text)) !== null) {
      const n = parseInt(m[1]);
      if (!isNaN(n) && n >= 1 && n <= 500 && n > maxNum) maxNum = n;
    }
  }
  return maxNum;
};

export const runEvaluationPipeline = async (questionPaperPath, rubricsPath, answerSheetPath) => {
  console.log('🚀 Starting Enhanced AI Evaluation Pipeline...');

  // Step 1: Extract and analyze question paper
  console.log('📄 Step 1: Extracting and analyzing question paper...');
  let questionPaperText = '';
  let questionPaperAnalysis = null;
  try {
    questionPaperText = await extractTextFromFile(questionPaperPath);
    console.log(`✅ Question paper extracted: ${questionPaperText.length} chars`);
    
    questionPaperAnalysis = analyzeQuestionPaper(questionPaperText);
    console.log(`✅ Question paper analyzed: ${questionPaperAnalysis.questions.length} questions, ${questionPaperAnalysis.sections.length} sections, ${questionPaperAnalysis.totalMarks} total marks`);
  } catch (e) {
    console.warn('⚠️  Question paper extraction failed:', e.message);
  }

  // Step 2: Extract and analyze marking scheme
  console.log('📄 Step 2: Extracting and analyzing marking scheme...');
  let rubricText = '';
  let markingSchemeAnalysis = null;
  try {
    rubricText = await extractTextFromFile(rubricsPath);
    console.log(`✅ Marking scheme extracted: ${rubricText.length} chars`);
    
    markingSchemeAnalysis = analyzeMarkingScheme(rubricText);
    console.log(`✅ Marking scheme analyzed: ${Object.keys(markingSchemeAnalysis.questionRubrics).length} question-specific rubrics`);
  } catch (e) {
    console.warn('⚠️  Marking scheme extraction failed, proceeding without it:', e.message);
  }

  // Step 3: Extract answer sheet text
  console.log('📄 Step 3: Extracting text from answer sheet...');
  let rawText = '';
  try {
    rawText = await extractTextFromFile(answerSheetPath);
    console.log(`✅ Answer sheet extracted: ${rawText.length} chars`);
  } catch (e) {
    console.warn('⚠️  Answer sheet extraction failed, using fallback:', e.message);
    rawText = 'Answer sheet content could not be extracted. Manual review required.';
  }

  // Step 4: Clean text (preserves multilingual content)
  console.log('🧹 Step 4: Cleaning text...');
  const cleanedText = cleanText(rawText);

  // Step 5: Split into question segments using question paper analysis
  console.log('🔪 Step 5: Splitting into questions using question paper analysis...');
  console.log(`📊 Question paper analysis has ${questionPaperAnalysis?.questions?.length || 0} questions`);
  console.log(`📊 Topic-based detection: ${questionPaperAnalysis?.metadata?.topicQuestionsDetected}`);
  
  // Compute an expected question count dynamically from multiple sources to avoid undercounting
  const qpCount = questionPaperAnalysis?.questions?.length || 0;
  const qpMetaCount = questionPaperAnalysis?.metadata?.questionCount || 0;
  const rubricCount = markingSchemeAnalysis?.metadata?.questionsWithRubrics || Object.keys(markingSchemeAnalysis?.questionRubrics || {}).length || 0;
  const highestFromAnswers = detectHighestQuestionNumberInText(cleanedText);
  const expectedQuestions = Math.max(qpCount, qpMetaCount, rubricCount, highestFromAnswers);
  console.log(`🔎 Expected questions derived - qp:${qpCount}, meta:${qpMetaCount}, rubric:${rubricCount}, answers:${highestFromAnswers} => using ${expectedQuestions}`);

  let segments = splitByQuestions(cleanedText, questionPaperAnalysis);

  console.log(`📝 Initial splitting found ${segments.length} segments`);
  
  // CRITICAL: If topic-based questions were detected, ensure all are represented
  if (questionPaperAnalysis?.metadata?.topicQuestionsDetected && questionPaperAnalysis?.questions?.length > 4) {
    console.log(`✅ TOPIC-BASED QUESTIONS DETECTED - ensuring all ${questionPaperAnalysis.questions.length} topics are evaluated`);
    
    // Verify all expected questions have segments
    const expectedNumbers = new Set(questionPaperAnalysis.questions.map(q => q.number));
    const foundNumbers = new Set(segments.map(s => s.number));
    
    if (expectedNumbers.size !== foundNumbers.size) {
      console.log(`⚠️ Segment count mismatch: Expected ${expectedNumbers.size}, found ${foundNumbers.size}`);
      
      // Fill in any missing segments
      const allSegments = [];
      for (const q of questionPaperAnalysis.questions) {
        const existing = segments.find(s => s.number === q.number);
        if (existing) {
          allSegments.push(existing);
        } else {
          allSegments.push({
            number: q.number,
            expectedMarks: q.marks,
            text: `No detailed answer provided for "${q.text}". Student response needed.`,
            section: q.section,
            topic: q.text
          });
          console.log(`📝 Created placeholder for missing topic: ${q.text}`);
        }
      }
      segments = allSegments;
    }
  }
  
  // CRITICAL FIX: If we're missing too many questions, try more aggressive splitting
  if (expectedQuestions > 0 && segments.length < expectedQuestions * 0.5) {
    console.log(`⚠️ Found only ${segments.length}/${expectedQuestions} questions, trying aggressive pattern matching...`);
    
    // Try multiple splitting strategies
    const aggressiveSegments = tryAggressiveSplitting(cleanedText, expectedQuestions);
    if (aggressiveSegments.length > segments.length) {
      console.log(`✅ Aggressive splitting found ${aggressiveSegments.length} segments, using those instead`);
      segments = aggressiveSegments;
    }
  }
  
  // CRITICAL FIX: If still missing questions, generate placeholders for all expected questions
  if (expectedQuestions > 0 && segments.length < expectedQuestions) {
    console.log(`🔧 Generating placeholder answers for missing questions...`);
    
    const existingNumbers = new Set(segments.map(s => s.number));
    const allSegments = [];
    
    // Add existing segments
    segments.forEach(s => allSegments.push(s));
    
    // Generate placeholders for missing questions
    for (let i = 1; i <= expectedQuestions; i++) {
      if (!existingNumbers.has(i)) {
        const questionInfo = questionPaperAnalysis.questions.find(q => q.number === i);
        allSegments.push({
          number: i,
          text: 'No answer provided for this question.',
          expectedMarks: questionInfo?.marks || 1
        });
      }
    }
    
    // Sort by question number
    allSegments.sort((a, b) => a.number - b.number);
    segments = allSegments;
    
    console.log(`✅ Generated ${segments.length} total segments (${segments.length - existingNumbers.size} placeholders)`);
  }
  
  if (segments.length === 0) {
    segments = [{ number: 1, text: cleanedText || 'No content detected', expectedMarks: questionPaperAnalysis?.questions?.[0]?.marks || 20 }];
  }
  
  console.log(`✅ Final result: ${segments.length} question segment(s) ready for evaluation`);

  // Step 6: Evaluate answers with full context (including diagram analysis)
  console.log('🤖 Step 6: Evaluating answers with question paper, marking scheme, and diagram analysis...');
  const questionWiseData = await evaluateAnswers(segments, rubricText, questionPaperAnalysis, markingSchemeAnalysis);
  
  // Log diagram analysis results
  const diagramQuestions = questionWiseData.filter(q => q.diagramAnalysis);
  if (diagramQuestions.length > 0) {
    console.log(`🎨 Found ${diagramQuestions.length} question(s) with diagrams:`);
    diagramQuestions.forEach(q => {
      console.log(`  → Q${q.questionNumber}: ${q.diagramAnalysis.type} diagram (${q.diagramAnalysis.elements} elements, ${Math.round(q.diagramAnalysis.completeness)}% complete)`);
    });
  }

  // Step 7: Calculate final metrics with comprehensive validation
  console.log('📊 Step 7: Calculating metrics with validation...');
  
  // CRITICAL FIX: Ensure we have valid question data
  if (!questionWiseData || questionWiseData.length === 0) {
    console.error('❌ No question data available for metrics calculation!');
    throw new Error('No question data available');
  }
  
  console.log(`📝 Calculating metrics from ${questionWiseData.length} evaluated questions`);
  
  // Calculate total marks - prefer question paper analysis when consistent, otherwise sum from evaluated questions
  const totalFromPaper = questionPaperAnalysis?.totalMarks || 0;
  const totalFromQuestions = questionWiseData.reduce((sum, q) => {
    const tm = (typeof q.totalMarks === 'number' && !isNaN(q.totalMarks)) ? q.totalMarks :
               (typeof q.expectedMarks === 'number' && !isNaN(q.expectedMarks)) ? q.expectedMarks : 0;
    return sum + tm;
  }, 0);

  let totalMarks = 0;
  if (totalFromPaper > 0) {
    // If question counts match or totals are close, prefer paper total
    const qpCount = questionPaperAnalysis?.questions?.length || 0;
    const qCount = questionWiseData.length;
    const diff = Math.abs(totalFromPaper - totalFromQuestions);
    const tolerance = Math.max(5, Math.round(totalFromPaper * 0.05)); // 5 or 5% tolerance

    if (qpCount === qCount || diff <= tolerance) {
      totalMarks = totalFromPaper;
      console.log(`✅ Using question paper total marks: ${totalMarks} (paper:${totalFromPaper} vs questions:${totalFromQuestions}, diff=${diff} tol=${tolerance})`);
    } else {
      // Mismatch detected: recalc from question data to reflect actual evaluated items
      totalMarks = totalFromQuestions || totalFromPaper;
      console.warn(`⚠️ Mismatch between paper total (${totalFromPaper}) and sum of question totals (${totalFromQuestions}). Using ${totalMarks} based on evaluated questions.`);
    }
  } else {
    totalMarks = totalFromQuestions || 100;
    console.log(`✅ Calculated total marks from evaluated questions: ${totalMarks}`);
  }
  
  // Fallback if still zero
  if (totalMarks <= 0) {
    totalMarks = 100;
    console.warn(`⚠️ Total marks was 0, using fallback: ${totalMarks}`);
  }
  
  // Calculate obtained marks
  const obtainedMarks = questionWiseData.reduce((sum, q) => sum + (q.marks || 0), 0);
  console.log(`📊 Obtained marks: ${obtainedMarks}`);
  
  // CRITICAL FIX: Validate that obtained marks don't exceed total marks
  const validatedObtainedMarks = Math.min(obtainedMarks, totalMarks);
  if (obtainedMarks > totalMarks) {
    console.error(`🚨 CRITICAL ERROR: Obtained marks (${obtainedMarks}) exceed total marks (${totalMarks})!`);
    console.error(`🔧 Capping obtained marks to ${validatedObtainedMarks}`);
  }
  
  // Calculate percentage with validation
  const percentage = Math.min(100, Math.max(0, Math.round((validatedObtainedMarks / totalMarks) * 100)));
  console.log(`📊 Final percentage: ${percentage}%`);
  
  // Validate percentage
  if (percentage > 100 || percentage < 0 || isNaN(percentage)) {
    console.error(`🚨 CRITICAL ERROR: Invalid percentage calculated: ${percentage}%`);
    throw new Error(`Invalid percentage: ${percentage}%`);
  }
  
  const confidence = calculateOverallConfidence(questionWiseData);
  const allMistakes = [...new Set(questionWiseData.flatMap(q => q.mistakes || []))];
  const allSuggestions = [...new Set(questionWiseData.flatMap(q => q.suggestions || []))];

  console.log(`✅ Pipeline complete: ${validatedObtainedMarks}/${totalMarks} (${percentage}%)`);
  console.log(`📊 Questions evaluated: ${questionWiseData.length}`);
  console.log(`🎯 Confidence: ${Math.round(confidence * 100)}%`);
  
  return { 
    totalMarks, 
    obtainedMarks: validatedObtainedMarks, 
    percentage, 
    questionWiseData, 
    overallMistakes: allMistakes, 
    overallSuggestions: allSuggestions, 
    confidence,
    questionPaperAnalysis,
    markingSchemeAnalysis
  };
};

// Background async wrapper — updates Evaluation status in DB
export const runEvaluationPipelineAsync = async (evaluationId, questionPaperPath, rubricsPath, answerSheetPath) => {
  try {
    console.log(`🔄 Async pipeline started for evaluation ${evaluationId}`);
    await safeUpdateStatus(evaluationId, 'processing');

    const result = await runEvaluationPipeline(questionPaperPath, rubricsPath, answerSheetPath);

    console.log(`🧾 Prepared result contains ${result.questionWiseData?.length || 0} evaluated question(s)`);
    if (result.questionWiseData && result.questionWiseData.length > 0) {
      const qnums = result.questionWiseData.map(q => q.questionNumber || q.number || q.question).slice(0, 50);
      console.log(`🔢 Questions in result (first 50): ${qnums.join(', ')}`);
    }

    await saveResult(evaluationId, result);
    await safeUpdateStatus(evaluationId, 'completed');
    console.log(`✅ Async pipeline completed for evaluation ${evaluationId}`);
  } catch (error) {
    console.error(`❌ Async pipeline failed for evaluation ${evaluationId}:`, error.message);
    await safeUpdateStatus(evaluationId, 'failed');
  }
};

const safeUpdateStatus = async (evaluationId, status) => {
  try {
    await Evaluation.findByIdAndUpdate(evaluationId, { status });
    console.log(`📝 Evaluation ${evaluationId} → ${status}`);
  } catch (err) {
    console.error(`Failed to update status to ${status}:`, err.message);
  }
};

const saveResult = async (evaluationId, result) => {
  try {
    const evaluation = await Evaluation.findById(evaluationId);
    if (!evaluation) throw new Error(`Evaluation not found: ${evaluationId}`);

    // Try to find student by roll number if provided and not already linked
    let studentId = evaluation.studentId;
    let studentProfile = null;
    
    console.log(`💾 Saving result for evaluation ${evaluationId}`);
    console.log(`🔗 Current student link: ${studentId ? 'Linked to ' + studentId : 'Not linked'}`);
    console.log(`📋 Metadata: Name="${evaluation.metadata?.studentName}", Roll="${evaluation.metadata?.studentRollNo}"`);
    
    if (evaluation.metadata?.studentRollNo && !studentId) {
      console.log(`🔍 Attempting to link student by roll number: ${evaluation.metadata.studentRollNo}`);
      try {
        const student = await User.findStudentByRollNumber(evaluation.metadata.studentRollNo);
        if (student) {
          studentId = student._id;
          studentProfile = {
            name: student.name,
            email: student.email,
            rollNumber: student.rollNumber,
            totalEvaluations: student.totalEvaluations || 0,
            averageScore: student.averageScore || 0,
            lastEvaluationDate: student.lastEvaluationDate
          };
          
          // Update evaluation with found student
          await Evaluation.findByIdAndUpdate(evaluationId, { studentId: student._id });
          console.log(`✅ Successfully linked evaluation to existing student: ${student.name} (${student.email}) - Roll: ${student.rollNumber} - ID: ${student._id}`);
        } else {
          console.log(`❌ No student found with roll number: ${evaluation.metadata.studentRollNo}`);
          
          // Try to create student if we have name and roll number
          if (evaluation.metadata?.studentName && evaluation.metadata?.studentRollNo) {
            console.log(`🆕 Attempting to create new student account...`);
            try {
              const { findOrCreateStudent } = await import('./studentLookupService.js');
              const newStudent = await findOrCreateStudent(
                evaluation.metadata.studentName, 
                evaluation.metadata.studentRollNo
              );
              
              if (newStudent) {
                studentId = newStudent._id;
                studentProfile = {
                  name: newStudent.name,
                  email: newStudent.email,
                  rollNumber: newStudent.rollNumber,
                  totalEvaluations: 0,
                  averageScore: 0,
                  lastEvaluationDate: null
                };
                
                // Update evaluation with new student
                await Evaluation.findByIdAndUpdate(evaluationId, { studentId: newStudent._id });
                console.log(`✅ Created and linked new student: ${newStudent.name} (${newStudent.email}) - Roll: ${newStudent.rollNumber} - ID: ${newStudent._id}`);
              }
            } catch (createError) {
              console.error(`❌ Failed to create student account:`, createError.message);
            }
          }
        }
      } catch (err) {
        console.warn('Error finding/creating student by roll number:', err.message);
      }
    } else if (studentId) {
      // Get existing student profile
      try {
        const student = await User.findById(studentId);
        if (student) {
          studentProfile = {
            name: student.name,
            email: student.email,
            rollNumber: student.rollNumber,
            totalEvaluations: student.totalEvaluations || 0,
            averageScore: student.averageScore || 0,
            lastEvaluationDate: student.lastEvaluationDate
          };
          console.log(`📊 Using existing student profile: ${student.name} (${student.email}) - ID: ${student._id}`);
        }
      } catch (err) {
        console.warn('Error fetching student profile:', err.message);
      }
    }

    // Generate personalized feedback
    const personalizedFeedback = generatePersonalizedFeedback(result, studentProfile);
    console.log(`🎯 Generated personalized feedback for ${studentProfile?.name || 'student'}`);

    // Defensive sanitization: ensure question-wise data and feedback are well-formed
    const ensureNumber = (v, fallback = 0) => {
      const n = Number(v);
      return (typeof n === 'number' && isFinite(n)) ? n : fallback;
    };

    const sanitizeQuestion = (q, idx) => {
      if (!q || typeof q !== 'object') q = {};
      const qnum = q.questionNumber || q.number || idx + 1;
      const total = ensureNumber(q.totalMarks, ensureNumber(q.expectedMarks, 1));
      const marks = Math.min(ensureNumber(q.marks, 0), total);

      const sanitized = {
        questionNumber: Number(qnum),
        questionText: q.questionText || q.text || '',
        marks,
        totalMarks: total,
        correctPoints: ensureNumber(q.correctPoints, Math.round(marks * 0.8)),
        missingPoints: ensureNumber(q.missingPoints, Math.max(0, total - marks)),
        confidence: typeof q.confidence === 'number' ? Math.max(0, Math.min(1, q.confidence)) : 0.5,
        language: q.language || 'english',
        section: q.section || null,
        mistakes: Array.isArray(q.mistakes) ? q.mistakes : [],
        suggestions: Array.isArray(q.suggestions) ? q.suggestions : [],
        detailedScores: {
          completeness: ensureNumber(q.detailedScores?.completeness, 0),
          correctness: ensureNumber(q.detailedScores?.correctness, 0),
          clarity: ensureNumber(q.detailedScores?.clarity, 0),
          depth: ensureNumber(q.detailedScores?.depth, 0),
        }
      };

      if (q.diagramAnalysis) {
        sanitized.diagramAnalysis = {
          type: q.diagramAnalysis.type || q.diagramType || null,
          completeness: ensureNumber(q.diagramAnalysis.completeness, 0),
          accuracy: ensureNumber(q.diagramAnalysis.accuracy, 0),
          labeling: ensureNumber(q.diagramAnalysis.labeling, 0),
          structure: ensureNumber(q.diagramAnalysis.structure, 0),
          marks: ensureNumber(q.diagramAnalysis.marks, 0),
          feedback: Array.isArray(q.diagramAnalysis.feedback) ? q.diagramAnalysis.feedback : [],
          suggestions: Array.isArray(q.diagramAnalysis.suggestions) ? q.diagramAnalysis.suggestions : [],
          elements: ensureNumber(q.diagramAnalysis.elements, 0)
        };
      }

      return sanitized;
    };

    const sanitizedQuestionWise = Array.isArray(result.questionWiseData)
      ? result.questionWiseData.map(sanitizeQuestion)
      : [];

    const sanitizedPersonalizedFeedback = personalizedFeedback || null;

    // Upsert — avoid duplicate key if pipeline retried
    const savedResult = await Result.findOneAndUpdate(
      { evaluationId: evaluation._id },
      {
        evaluationId: evaluation._id,
        studentId: studentId,
        teacherId: evaluation.teacherId,
        subject: evaluation.subject,
        totalMarks: result.totalMarks,
        obtainedMarks: result.obtainedMarks,
        percentage: result.percentage,
        questionWiseData: sanitizedQuestionWise,
        overallMistakes: result.overallMistakes,
        overallSuggestions: result.overallSuggestions,
        confidence: result.confidence,
        // Add personalized feedback (sanitized)
        personalizedFeedback: sanitizedPersonalizedFeedback,
        questionPaperAnalysis: result.questionPaperAnalysis ? {
          totalMarks: result.questionPaperAnalysis.totalMarks,
          questionCount: result.questionPaperAnalysis.metadata?.questionCount || 0,
          sectionCount: result.questionPaperAnalysis.metadata?.sectionCount || 0,
          sections: result.questionPaperAnalysis.sections?.map(s => ({
            name: s.name,
            title: s.title,
            totalMarks: s.totalMarks
          })) || [],
        } : undefined,
        markingSchemeAnalysis: result.markingSchemeAnalysis ? {
          questionsWithRubrics: result.markingSchemeAnalysis.metadata?.questionsWithRubrics || 0,
        } : undefined,
      },
      { upsert: true, new: true }
    );

    // Update student's performance statistics
    if (studentId) {
      try {
        await updateStudentStats(studentId, result.percentage);
        console.log(`📊 Updated performance stats for student ${studentId}`);
      } catch (err) {
        console.warn('Error updating student stats:', err.message);
      }
    }

    console.log(`📄 Result saved successfully for evaluation ${evaluationId}`);
    if (studentId) {
      console.log(`🎉 Student will see this result in their dashboard: ${studentProfile?.email} (ID: ${studentId})`);
      console.log(`📊 Result details: ${result.obtainedMarks}/${result.totalMarks} (${result.percentage}%) in ${evaluation.subject}`);
    } else {
      console.log(`⚠️ Result not linked to any student account`);
    }
    
    return savedResult;
  } catch (err) {
    console.error('Failed to save result:', err.message);
    throw err;
  }
};

// Helper function to update student performance statistics
const updateStudentStats = async (studentId, newScore) => {
  try {
    const student = await User.findById(studentId);
    if (!student) return;

    const currentTotal = student.totalEvaluations || 0;
    const currentAverage = student.averageScore || 0;
    
    // Calculate new average
    const newTotal = currentTotal + 1;
    const newAverage = ((currentAverage * currentTotal) + newScore) / newTotal;

    await User.findByIdAndUpdate(studentId, {
      totalEvaluations: newTotal,
      averageScore: Math.round(newAverage * 100) / 100, // Round to 2 decimal places
      lastEvaluationDate: new Date()
    });
  } catch (err) {
    console.error('Error updating student stats:', err.message);
  }
};

export default { runEvaluationPipeline, runEvaluationPipelineAsync };
