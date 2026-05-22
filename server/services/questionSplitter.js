// SMART QUESTION SPLITTER - USES ACTUAL QUESTION PAPER ANALYSIS WITH ENHANCED PATTERNS

import { intelligentlySegmentAnswers } from './intelligentAnswerSegmenter.js';

export const splitByQuestions = (text, questionPaperAnalysis = null) => {
  console.log('🔪 SMART splitter - Using actual question paper analysis');
  
  if (!text) text = 'No answer provided';
  
  // CRITICAL FIX: Use actual questions from question paper analysis
  if (questionPaperAnalysis && questionPaperAnalysis.questions && questionPaperAnalysis.questions.length > 0) {
    console.log(`📊 Using ${questionPaperAnalysis.questions.length} questions from question paper analysis`);
    
    const segments = [];
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
    
    // Check if we're dealing with topic-based questions
    const isTopicBased = questionPaperAnalysis.metadata?.topicQuestionsDetected || 
                         questionPaperAnalysis.metadata?.calculationMethod === 'topics';
    
    if (isTopicBased) {
      console.log('📚 Detected topic-based questions - using topic matching');
      
      // For topic-based, try to match topics to answer sections
      for (const questionInfo of questionPaperAnalysis.questions) {
        const topicName = questionInfo.text; // This is the topic name
        let answerText = 'No answer provided for this question.';
        
        // Try to find content related to this topic
        const topicPatterns = [
          new RegExp(`${topicName}[\\s\\S]*?(?=^[A-Z]|\\n[A-Z]|\\n\\d+\\.|$)`, 'im'),
          new RegExp(`${topicName}[\\s\\S]{0,500}`, 'im'),
          new RegExp(`\\b${topicName}\\b`, 'i'),
        ];
        
        for (const pattern of topicPatterns) {
          const match = text.match(pattern);
          if (match) {
            answerText = match[0].replace(topicName, '').trim();
            if (answerText.length > 20) {
              console.log(`✅ Found content for topic "${topicName}": ${answerText.length} chars`);
              break;
            }
          }
        }
        
        segments.push({
          number: questionInfo.number,
          expectedMarks: questionInfo.marks,
          text: answerText || `No answer provided for ${topicName}.`,
          section: questionInfo.section,
          topic: topicName
        });
      }
    } else {
      console.log('📝 Using numbered question matching');
      
      // Build a map of question answers found in the text
      const answerMap = new Map();
      let currentQuestionNum = null;
      let currentAnswer = '';
      
      // Enhanced patterns to detect question numbers in the answer sheet
      const questionDetectionPatterns = [
        /^Q\.?\s*(\d+)[\s.):\-]/i,                    // "Q.1 ", "Q1 ", "Q.1) ", etc
        /^Question\s+(\d+)[\s.):\-]/i,               // "Question 1 "
        /^\((\d+)\)[\s]/,                             // "(1) "
        /^\[\s*(\d+)\s*\][\s]/,                       // "[1] "
        /^(\d+)[\s.):\-]/,                            // "1. " or "1) " or "1: "
        /^[\s]*(\d+)[\s]*[.):\-]/,                   // Flexible spacing
        /^QUESTION\s+(\d+)/i,                         // "QUESTION 1"
        /^Ques\.?\s+(\d+)/i,                          // "Ques. 1"
        /Answer\s+(?:to\s+)?(\d+)/i,                 // "Answer to 1" or "Answer 1"
        /Answer\s*(-|:)?\s*(\d+)/i,                  // "Answer: 1" or "Answer - 1"
      ];
      
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        let detectedQNum = null;
        
        // Try each pattern
        for (const pattern of questionDetectionPatterns) {
          const match = line.match(pattern);
          if (match) {
            const num = match[1] ? parseInt(match[1]) : parseInt(match[2]);
            if (num >= 1 && num <= 500) {
              detectedQNum = num;
              break;
            }
          }
        }
        
        if (detectedQNum) {
          // Save previous answer
          if (currentQuestionNum !== null && currentAnswer.trim()) {
            answerMap.set(currentQuestionNum, currentAnswer.trim());
            console.log(`✅ Q${currentQuestionNum}: Extracted ${currentAnswer.trim().length} chars`);
          }
          
          // Start new answer
          currentQuestionNum = detectedQNum;
          const lineContent = line.replace(/^.*?(\d+)[\s.):\-]*/, '').trim();
          currentAnswer = lineContent;
        } else if (currentQuestionNum !== null) {
          // Append to current answer
          currentAnswer += ' ' + line;
        }
      }
      
      // Save last answer
      if (currentQuestionNum !== null && currentAnswer.trim()) {
        answerMap.set(currentQuestionNum, currentAnswer.trim());
        console.log(`✅ Q${currentQuestionNum}: Extracted ${currentAnswer.trim().length} chars (final)`);
      }
      
      console.log(`📝 Extracted answers for ${answerMap.size} questions`);
      
      // Now create segments for all questions from question paper analysis
      for (const questionInfo of questionPaperAnalysis.questions) {
        let answerText = answerMap.get(questionInfo.number);
        
        if (!answerText) {
          // Try to find by patterns in raw text if not in map
          const patterns = [
            new RegExp(`^Q\\.?\\s*${questionInfo.number}[\\s.):\\-]+(.+?)(?=^Q\\.?\\s*\\d+|$)`, 'igm'),
            new RegExp(`^Question\\s*${questionInfo.number}[\\s.):\\-]+(.+?)(?=^Question\\s*\\d+|$)`, 'igm'),
            new RegExp(`^\\s*${questionInfo.number}[\\s.):\\-]+(.+?)(?=^\\s*\\d+[\\s.):\\-]|$)`, 'm'),
          ];
          
          for (const pattern of patterns) {
            const match = text.match(pattern);
            if (match) {
              answerText = match[1] ? match[1].trim() : match[0].trim();
              if (answerText.length > 10) {
                console.log(`✅ Found answer for Q${questionInfo.number} via fallback pattern`);
                break;
              }
            }
          }
        }
        
        if (!answerText) {
          // If still no answer, use placeholder with proper format
          answerText = 'No answer provided for this question.';
          console.log(`⚠️ Q${questionInfo.number}: No answer found, using placeholder`);
        }
        
        // Truncate very long answers to reasonable length (5000 chars)
        if (answerText.length > 5000) {
          console.log(`⚠️ Q${questionInfo.number}: Answer too long (${answerText.length} chars), truncating`);
          answerText = answerText.substring(0, 5000) + '...';
        }
        
        segments.push({
          number: questionInfo.number,
          expectedMarks: questionInfo.marks,
          text: answerText,
          section: questionInfo.section
        });
      }
    }
    
    console.log(`✅ Generated ${segments.length} question segments from question paper analysis`);
    
    // CRITICAL FIX: If we found very few segments compared to expected questions,
    // use intelligent AI-based segmentation
    const expectedQuestions = questionPaperAnalysis.questions.length;
    const foundSegments = segments.length;
    
    if (foundSegments < expectedQuestions * 0.5) {
      console.log(`⚠️ Only found ${foundSegments}/${expectedQuestions} segments with traditional methods`);
      console.log(`🧠 Activating intelligent AI-based answer segmentation...`);
      
      const intelligentSegments = intelligentlySegmentAnswers(text, questionPaperAnalysis.questions);
      
      if (intelligentSegments.length > foundSegments) {
        console.log(`✅ Intelligent segmentation found ${intelligentSegments.length} segments - using those instead`);
        return intelligentSegments;
      }
    }
    
    return segments;
  }
  
  // Fallback: Try to detect questions from the answer text itself
  console.log('⚠️ No question paper analysis available, trying to detect questions from answer text');
  
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const segments = [];
  let currentSegment = null;
  
  const questionPatterns = [
    /^Q\.?\s*(\d+)[\s.):\-]+/i,
    /^Question\s*(\d+)[\s.):\-]+/i,
    /^\((\d+)\)[\s]/,
    /^\[\s*(\d+)\s*\]/,
    /^(\d+)[\s.):\-]+/,
    /^[\s]*(\d+)\s*[.):\-]/,
    /^QUESTION\s*(\d+)/i,
  ];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let questionMatch = null;
    let questionNumber = null;
    
    for (const pattern of questionPatterns) {
      questionMatch = line.match(pattern);
      if (questionMatch) {
        questionNumber = parseInt(questionMatch[1]);
        if (questionNumber >= 1 && questionNumber <= 500) {
          break;
        }
        questionNumber = null;
      }
    }
    
    if (questionMatch && questionNumber) {
      // Save previous segment
      if (currentSegment && currentSegment.text.trim()) {
        segments.push(currentSegment);
      }
      
      // Start new segment
      currentSegment = {
        number: questionNumber,
        expectedMarks: 10, // Default marks
        text: line.replace(questionMatch[0], '').trim(),
        section: null
      };
    } else if (currentSegment) {
      currentSegment.text += ' ' + line;
    } else if (segments.length === 0) {
      // First content without question marker
      currentSegment = {
        number: 1,
        expectedMarks: 10,
        text: line,
        section: null
      };
    }
  }
  
  // Add final segment
  if (currentSegment && currentSegment.text.trim()) {
    segments.push(currentSegment);
  }
  
  // If no questions detected, create single segment
  if (segments.length === 0) {
    segments.push({
      number: 1,
      expectedMarks: 100,
      text: text || 'No answer provided',
      section: null
    });
  }
  
  console.log(`✅ Detected ${segments.length} question segments from answer text`);
  return segments;
};

export const groupBySection = (text, sectionMarkers = ['A', 'B', 'C']) => {
  return {};
};

export default {
  splitByQuestions,
  groupBySection,
};