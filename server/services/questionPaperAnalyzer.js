// ENHANCED QUESTION PAPER ANALYZER - DETECTS ACTUAL QUESTIONS FROM PDF

export const analyzeQuestionPaper = (questionPaperText) => {
  console.log('🔍 ENHANCED analyzer - detecting actual questions from PDF');
  
  if (!questionPaperText || !questionPaperText.trim()) {
    console.warn('⚠️ Empty question paper provided');
    return {
      questions: [],
      sections: [],
      totalMarks: 100,
      metadata: { error: 'Empty question paper' }
    };
  }

  const lines = questionPaperText.split('\n').map(l => l.trim()).filter(Boolean);
  console.log(`📄 Processing ${lines.length} lines of text`);
  
  const questions = [];
  let totalMarks = 0;

  // STEP 1: Detect total marks from PDF
  console.log('🎯 Step 1: Detecting total marks from PDF...');
  
  const totalMarksPatterns = [
    /(?:maximum\s+marks?\s*:?\s*)(\d+)/i,
    /(?:max\.?\s*marks?\s*:?\s*)(\d+)/i,
    /(?:total\s+marks?\s*:?\s*)(\d+)/i,
    /(?:full\s+marks?\s*:?\s*)(\d+)/i,
    /marks?\s*:?\s*(\d+)/i,
    /(\d+)\s*marks?/i
  ];

  for (const pattern of totalMarksPatterns) {
    const match = questionPaperText.match(pattern);
    if (match) {
      const detectedMarks = parseInt(match[1]);
      if (detectedMarks >= 10 && detectedMarks <= 200) { // Reasonable range
        totalMarks = detectedMarks;
        console.log(`✅ Found total marks from PDF: ${totalMarks}`);
        break;
      }
    }
  }

  // STEP 2: Detect actual questions from PDF with enhanced patterns
  console.log('📝 Step 2: Detecting actual questions from PDF...');
  
  const questionPatterns = [
    /^Q\.?\s*(\d+)[\s.):\-]+(.+)/i,           // Q1, Q.1, Q1:, Q1-
    /^Question\s*(\d+)[\s.):\-]+(.+)/i,       // Question 1, Question 1:
    /^(\d+)[\s.):\-]+(.+)/,                   // 1. 1) 1: 1-
    /^\s*(\d+)\s*[\.\)](.+)/,                 // 1. or 1)
    /^(\d+)\s*[\.]\s*(.+)/,                   // 1. with space
  ];
  
  const marksPattern = /[\[\(]?\s*(\d+)\s*(?:marks?|pts?|points?)\s*[\]\)]?/i;
  
  let currentQuestion = null;
  const processedQuestions = new Set();
  let maxQuestionNumber = 0;

  // Enhanced question detection
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Skip obvious header/footer lines
    if (line.toLowerCase().includes('page') || 
        line.toLowerCase().includes('time:') ||
        line.toLowerCase().includes('instructions') ||
        (i < 10 && (line.toLowerCase().includes('max') || line.toLowerCase().includes('total')))) {
      continue;
    }
    
    // Try to find question number
    let questionMatch = null;
    let questionNumber = null;
    let questionText = '';
    
    for (const pattern of questionPatterns) {
      questionMatch = line.match(pattern);
      if (questionMatch) {
        questionNumber = parseInt(questionMatch[1]);
        questionText = questionMatch[2] ? questionMatch[2].trim() : '';
        
        // Validate question number is reasonable
        if (questionNumber >= 1 && questionNumber <= 100 && !processedQuestions.has(questionNumber)) {
          processedQuestions.add(questionNumber);
          maxQuestionNumber = Math.max(maxQuestionNumber, questionNumber);
          console.log(`✅ Found Question ${questionNumber} in PDF: "${questionText.substring(0, 50)}..."`);
          break;
        }
        questionNumber = null;
        questionText = '';
      }
    }
    
    if (questionMatch && questionNumber) {
      // Save previous question
      if (currentQuestion) {
        questions.push(currentQuestion);
      }

      // Extract marks from current line or look ahead
      let marks = 0;
      
      // Look for marks in current line
      const marksMatch = line.match(marksPattern);
      if (marksMatch) {
        marks = parseInt(marksMatch[1]);
        questionText = questionText.replace(marksPattern, '').trim();
      } else {
        // Look ahead for marks in next 3 lines
        for (let j = i + 1; j < Math.min(i + 4, lines.length); j++) {
          const nextMarksMatch = lines[j].match(marksPattern);
          if (nextMarksMatch) {
            marks = parseInt(nextMarksMatch[1]);
            break;
          }
        }
      }

      // Default marks if not found - distribute total marks evenly
      if (marks === 0) {
        if (totalMarks > 0 && maxQuestionNumber > 0) {
          marks = Math.ceil(totalMarks / maxQuestionNumber);
        } else {
          marks = 10; // Default fallback
        }
      }

      currentQuestion = {
        number: questionNumber,
        text: questionText,
        marks: marks,
        subQuestions: [],
        section: null
      };
    } else if (currentQuestion && line.length > 10 && !line.match(/^\d+[\s.)]/)) {
      // Append to current question text (avoid appending other question numbers)
      currentQuestion.text += ' ' + line;
    }
  }

  // Save last question
  if (currentQuestion) {
    questions.push(currentQuestion);
  }

  // STEP 3: Validate and fill gaps
  console.log(`📊 Found ${questions.length} questions, max question number: ${maxQuestionNumber}`);
  
  // If we found questions but some are missing, fill gaps
  if (questions.length > 0 && maxQuestionNumber > questions.length) {
    const existingNumbers = new Set(questions.map(q => q.number));
    const avgMarks = totalMarks > 0 ? Math.ceil(totalMarks / maxQuestionNumber) : 10;
    
    for (let i = 1; i <= maxQuestionNumber; i++) {
      if (!existingNumbers.has(i)) {
        questions.push({
          number: i,
          text: `Question ${i}`,
          marks: avgMarks,
          subQuestions: [],
          section: null
        });
        console.log(`📝 Added placeholder for missing Question ${i} (${avgMarks} marks)`);
      }
    }
    
    // Sort by question number
    questions.sort((a, b) => a.number - b.number);
  }

  // STEP 4: Final validation and marks adjustment
  const calculatedTotal = questions.reduce((sum, q) => sum + q.marks, 0);
  
  // If total marks from PDF doesn't match calculated, adjust proportionally
  if (totalMarks > 0 && Math.abs(calculatedTotal - totalMarks) > 5) {
    console.log(`⚖️ Adjusting marks: PDF says ${totalMarks}, calculated ${calculatedTotal}`);
    const ratio = totalMarks / calculatedTotal;
    questions.forEach(q => {
      q.marks = Math.max(1, Math.round(q.marks * ratio));
    });
  }
  
  const finalTotalMarks = totalMarks > 0 ? totalMarks : calculatedTotal;

  console.log(`🏁 Final results: ${questions.length} questions, ${finalTotalMarks} total marks`);
  console.log(`📋 Questions detected: ${questions.map(q => `Q${q.number}(${q.marks}m)`).join(', ')}`);

  return {
    questions,
    sections: [],
    totalMarks: finalTotalMarks,
    metadata: {
      questionCount: questions.length,
      sectionCount: 0,
      hasSubQuestions: false,
      calculatedFromSections: false,
      detectedFromHeader: totalMarks > 0,
      calculationMethod: 'enhanced-pdf-detection'
    }
  };
};

export const analyzeMarkingScheme = (rubricText) => {
  return {
    criteria: [],
    questionRubrics: {},
    generalGuidelines: []
  };
};

export default {
  analyzeQuestionPaper,
  analyzeMarkingScheme
};