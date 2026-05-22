// Advanced Question Paper Analyzer - Handles section-based question papers with precise detection

/**
 * Advanced analyzer specifically designed for educational question papers
 * with section-based structure (A, B, C, D, E) and varying marks per section
 */

export const analyzeQuestionPaper = (questionPaperText) => {
  console.log('🚀 Starting Advanced Question Paper Analysis...');
  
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
  const sections = [];
  let totalMarks = 0;

  // STEP 0: Try to detect total question count from common patterns
  console.log('🔢 Step 0: Attempting to detect total question count...');
  let detectedMaxQuestionCount = 0;
  const questionCountPatterns = [
    /Total\s+Questions?\s*:?\s*(\d+)/i,
    /Number\s+of\s+Questions?\s*:?\s*(\d+)/i,
    /Total\s+Q(?:uestions?)?\s*:?\s*(\d+)/i,
    /(?:a|all)\s+(?:the\s+)?(\d+)\s+questions?/i,
  ];
  
  for (const pattern of questionCountPatterns) {
    const match = questionPaperText.match(pattern);
    if (match) {
      detectedMaxQuestionCount = parseInt(match[1]);
      console.log(`✅ Detected max questions from pattern: ${detectedMaxQuestionCount}`);
      break;
    }
  }

  // STEP 1: Detect total marks from header
  console.log('🎯 Step 1: Detecting total marks from header...');
  
  // Try multiple heuristics to detect the exam's total marks
  const totalMarksCandidates = [];
  const totalPatterns = [
    /(?:maximum\s+marks?\s*:?\s*|max\.?\s*marks?\s*:?\s*|total\s+marks?\s*:?\s*)(\d+)/i,
    /total\s*[:=]?\s*(\d+)\s*marks?/i,
    /grand\s+total\s*[:=]?\s*(\d+)/i,
    /(\d+)\s*[xX×]\s*(\d+)\s*=\s*(\d+)/, // "21 x 2 = 42"
  ];

  for (const pattern of totalPatterns) {
    const m = questionPaperText.match(pattern);
    if (m) {
      // If pattern with multiplication was used, prefer the RHS if present
      if (m[3]) {
        totalMarksCandidates.push(parseInt(m[3]));
      } else if (m[1]) {
        totalMarksCandidates.push(parseInt(m[1]));
      }
    }
  }

  // Also check tail lines for a total mention like "Total: 40" often found at bottom
  const tail = lines.slice(-8).join(' ');
  const tailMatch = tail.match(/(?:total|grand\s*total|maximum)\s*[:=]?\s*(\d+)/i);
  if (tailMatch) totalMarksCandidates.push(parseInt(tailMatch[1]));

  if (totalMarksCandidates.length > 0) {
    // Choose the most common candidate or the largest reasonable
    const counts = {};
    for (const c of totalMarksCandidates) counts[c] = (counts[c] || 0) + 1;
    const sorted = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
    totalMarks = parseInt(sorted[0]);
    console.log(`✅ Detected total marks from heuristics: ${totalMarks} (candidates: ${totalMarksCandidates.join(', ')})`);
  } else {
    console.warn('⚠️ Could not detect total marks from header heuristics, will calculate from sections/questions');
  }

  // STEP 1.5: Detect topic-based questions (for handwritten/scanned documents)
  console.log('📚 Step 1.5: Detecting topic-based questions...');
  
  // Expanded topic patterns for various subjects
  const topicPatterns = [
    // XP/Agile topics
    /(Extreme Programming|Agile|Scrum|XP|Testing|Communication|Feedback|Courage|Simplicity|Respect|Pair Programming|Refactoring|Continuous Integration)/i,
    // Software Engineering 
    /(Design Pattern|Architecture|Framework|Database|Security|Performance|Optimization|Web Development|API|REST)/i,
    // Programming concepts
    /(Algorithm|Data Structure|OOP|Inheritance|Polymorphism|Encapsulation|Abstraction|Exception Handling|Threading|Concurrency)/i,
    // Other common topics
    /(Cloud Computing|DevOps|Microservices|Container|Docker|Kubernetes|Machine Learning|Artificial Intelligence|Deep Learning)/i,
  ];
  
  const topicQuestions = [];
  const processedTopics = new Set();
  
  for (const line of lines) {
    // First try to find topic numbers/headers at line start
    if (/^[A-Z][A-Za-z\s]{2,50}$/.test(line) && line.length < 60) {
      // This looks like a topic/heading line (capitalized, not too long)
      if (!processedTopics.has(line) && line.length > 3) {
        processedTopics.add(line);
        topicQuestions.push({
          number: topicQuestions.length + 1,
          text: line,
          marks: 10,
          section: null
        });
        console.log(`✅ Detected topic question (heading): ${line}`);
      }
    }
    
    // Then try pattern matching
    for (const pattern of topicPatterns) {
      const topicMatch = line.match(pattern);
      if (topicMatch) {
        const topic = topicMatch[1];
        if (!processedTopics.has(topic) && topic.length > 2) {
          processedTopics.add(topic);
          topicQuestions.push({
            number: topicQuestions.length + 1,
            text: topic,
            marks: 10,
            section: null
          });
          console.log(`✅ Detected topic question (pattern): ${topic}`);
        }
        break;
      }
    }
  }
  
  if (topicQuestions.length > 4) {
    console.log(`✅ Found ${topicQuestions.length} topic-based questions - will use for evaluation`);
  }

  // STEP 2: Parse section structure from instructions
  console.log('📚 Step 2: Parsing section structure from instructions...');
  
  const sectionStructure = [];
  
  // Look for section instruction patterns like:
  // "Section A consists of 21 questions (1 to 21). Each question carries 1 Mark."
  const sectionInstructionPattern = /Section\s+([A-E])\s+consists\s+of\s+(\d+)\s+questions?\s*\((\d+)\s+to\s+(\d+)\).*?Each\s+question\s+carries\s+(\d+)\s+Mark/gi;
  
  let match;
  while ((match = sectionInstructionPattern.exec(questionPaperText)) !== null) {
    const sectionName = match[1];
    const questionCount = parseInt(match[2]);
    const startQ = parseInt(match[3]);
    const endQ = parseInt(match[4]);
    const marksPerQ = parseInt(match[5]);
    
    sectionStructure.push({
      name: sectionName,
      questionCount: questionCount,
      startQuestion: startQ,
      endQuestion: endQ,
      marksPerQuestion: marksPerQ,
      totalMarks: questionCount * marksPerQ
    });
    
    console.log(`📖 Section ${sectionName}: Q${startQ}-${endQ} (${questionCount} questions × ${marksPerQ} marks = ${questionCount * marksPerQ} total)`);
  }

  // STEP 3: Alternative parsing for compact format like "Section-A (21 x 1 = 21 Marks)"
  if (sectionStructure.length === 0) {
    console.log('🔍 Trying alternative section format parsing...');
    
    const compactSectionPattern = /Section[-\s]*([A-E])\s*\(\s*(\d+)\s*[xX×]\s*(\d+)\s*=\s*(\d+)\s*Marks?\s*\)/gi;
    
    let currentQuestionNumber = 1;
    while ((match = compactSectionPattern.exec(questionPaperText)) !== null) {
      const sectionName = match[1];
      const questionCount = parseInt(match[2]);
      const marksPerQ = parseInt(match[3]);
      const totalSectionMarks = parseInt(match[4]);
      
      sectionStructure.push({
        name: sectionName,
        questionCount: questionCount,
        startQuestion: currentQuestionNumber,
        endQuestion: currentQuestionNumber + questionCount - 1,
        marksPerQuestion: marksPerQ,
        totalMarks: totalSectionMarks
      });
      
      console.log(`📖 Section ${sectionName}: Q${currentQuestionNumber}-${currentQuestionNumber + questionCount - 1} (${questionCount} questions × ${marksPerQ} marks = ${totalSectionMarks} total)`);
      
      currentQuestionNumber += questionCount;
    }
  }

  // STEP 4: Generate questions based on section structure
  console.log('🔢 Step 4: Generating questions based on section structure...');
  
  if (sectionStructure.length > 0) {
    for (const section of sectionStructure) {
      const sectionObj = {
        name: section.name,
        title: `Section ${section.name}`,
        questions: [],
        totalMarks: section.totalMarks,
        questionsCount: section.questionCount,
        marksPerQuestion: section.marksPerQuestion
      };
      
      // Generate questions for this section
      for (let qNum = section.startQuestion; qNum <= section.endQuestion; qNum++) {
        const question = {
          number: qNum,
          text: `Question ${qNum}`, // Placeholder text
          marks: section.marksPerQuestion,
          subQuestions: [],
          section: section.name
        };
        
        questions.push(question);
        sectionObj.questions.push(question);
      }
      
      sections.push(sectionObj);
    }
    
    console.log(`✅ Generated ${questions.length} questions across ${sections.length} sections`);
  } else {
    console.warn('⚠️ No section structure found, using enhanced fallback detection');
    
    // Enhanced Fallback: Try multiple patterns to detect questions
    const questionPatterns = [
      /^Q\.?\s*(\d+)[\s.):\-]/im,                    // "Q.1 " or "Q1 " or "Q.1) " etc
      /^Question\s+(\d+)[\s.):\-]/im,               // "Question 1 "
      /^\((\d+)\)[\s]/i,                            // "(1) "
      /^\[\s*(\d+)\s*\][\s]/i,                      // "[1] "
      /^(\d+)[\s.):\-]/,                             // "1. " or "1) " or "1: " at start of line
      /^[\s]*(\d+)\s*[-.)]/,                        // " 1. " or " 1) " with leading space
      /^QUESTION\s+(\d+)/i,                         // "QUESTION 1"
      /^Ques\.?\s+(\d+)/i,                          // "Ques. 1" or "Ques 1"
    ];
    
    let currentQuestion = null;
    const processedNumbers = new Set();
    
    for (const line of lines) {
      let qNum = null;
      
      // Try each pattern
      for (const pattern of questionPatterns) {
        const qMatch = line.match(pattern);
        if (qMatch) {
          const num = parseInt(qMatch[1]);
          if (num >= 1 && num <= 200) { // Extended range
            qNum = num;
            break;
          }
        }
      }
      
      if (qNum && !processedNumbers.has(qNum)) {
        if (currentQuestion) {
          questions.push(currentQuestion);
        }
        
        processedNumbers.add(qNum);
        
        // Try to extract marks from the line
        let marks = 10; // Default
        const marksMatch = line.match(/(\d+)\s*(?:marks?|pts?|m|points?)/i);
        if (marksMatch) {
          marks = parseInt(marksMatch[1]);
        }
        
        currentQuestion = {
          number: qNum,
          text: line.substring(0, 100), // First 100 chars
          marks: marks,
          subQuestions: [],
          section: null
        };
        
        console.log(`📝 Detected Q${qNum} (${marks} marks)`);
      } else if (currentQuestion && line.trim().length > 0 && !qNum) {
        // Append to current question if not a new question
        currentQuestion.text += ' ' + line.substring(0, 50);
      }
    }
    
    if (currentQuestion) {
      questions.push(currentQuestion);
    }
  }

  // STEP 5: Calculate final total marks
  console.log('🧮 Step 5: Calculating final total marks...');
  
  // CRITICAL: If topic questions were found and are more than 4, use those instead
  let finalQuestions = questions;
  let finalSections = sections;
  
  if (topicQuestions && topicQuestions.length > 4) {
    console.log(`\n✅ USING TOPIC-BASED QUESTIONS: Found ${topicQuestions.length} topics instead of ${questions.length} numbered questions`);
    finalQuestions = topicQuestions;
    finalSections = []; // No sections for topic-based
  }
  
  let calculatedTotal = 0;
  if (finalSections.length > 0) {
    calculatedTotal = finalSections.reduce((sum, s) => sum + s.totalMarks, 0);
    console.log(`📊 Calculated from sections: ${calculatedTotal}`);
  } else {
    calculatedTotal = finalQuestions.reduce((sum, q) => sum + q.marks, 0);
    console.log(`📊 Calculated from questions: ${calculatedTotal}`);
  }

  // Use detected total marks if available and reasonable, otherwise use calculated
  const finalTotalMarks = (totalMarks > 0 && Math.abs(totalMarks - calculatedTotal) <= 10) 
    ? totalMarks 
    : calculatedTotal || 100;

  console.log(`🏁 Final Results:`);
  console.log(`   Total Questions: ${finalQuestions.length}`);
  console.log(`   Total Sections: ${finalSections.length}`);
  console.log(`   Total Marks: ${finalTotalMarks}`);
  
  // Log section breakdown
  finalSections.forEach(section => {
    console.log(`   Section ${section.name}: ${section.questionsCount} questions × ${section.marksPerQuestion} marks = ${section.totalMarks} total`);
  });

  return {
    questions: finalQuestions,
    sections: finalSections,
    totalMarks: finalTotalMarks,
    metadata: {
      questionCount: finalQuestions.length,
      sectionCount: finalSections.length,
      hasSubQuestions: false,
      calculatedFromSections: finalSections.length > 0,
      detectedFromHeader: totalMarks > 0,
      calculationMethod: finalSections.length > 0 ? 'sections' : (topicQuestions.length > 4 ? 'topics' : 'questions'),
      sectionStructure: sectionStructure,
      topicQuestionsDetected: topicQuestions.length > 4
    }
  };
};

/**
 * Enhanced marking scheme analyzer
 */
export const analyzeMarkingScheme = (rubricText) => {
  if (!rubricText || !rubricText.trim()) {
    return {
      criteria: [],
      questionRubrics: {},
      generalGuidelines: []
    };
  }

  const lines = rubricText.split('\n').map(l => l.trim()).filter(Boolean);
  const questionRubrics = {};
  const generalGuidelines = [];
  let currentQuestionNum = null;

  const questionPattern = /^(?:Q\.?|Question|Ques\.?)\s*(\d+)[\s:.\-]*/i;
  const marksPattern = /(\d+)\s*(?:marks?|pts?|points?)/i;
  const criteriaPattern = /^[\-\*•]\s*(.+)/;

  for (const line of lines) {
    const qMatch = line.match(questionPattern);
    if (qMatch) {
      currentQuestionNum = parseInt(qMatch[1]);
      questionRubrics[currentQuestionNum] = {
        criteria: [],
        keywords: [],
        maxMarks: 0
      };
      continue;
    }

    const marksMatch = line.match(marksPattern);
    if (marksMatch && currentQuestionNum) {
      questionRubrics[currentQuestionNum].maxMarks = parseInt(marksMatch[1]);
    }

    const criteriaMatch = line.match(criteriaPattern);
    if (criteriaMatch) {
      const criterion = criteriaMatch[1].trim();
      if (currentQuestionNum && questionRubrics[currentQuestionNum]) {
        questionRubrics[currentQuestionNum].criteria.push(criterion);
        const keywords = criterion.toLowerCase()
          .split(/[\s,;]+/)
          .filter(w => w.length > 3);
        questionRubrics[currentQuestionNum].keywords.push(...keywords);
      } else {
        generalGuidelines.push(criterion);
      }
    } else if (line.length > 20) {
      if (currentQuestionNum && questionRubrics[currentQuestionNum]) {
        questionRubrics[currentQuestionNum].criteria.push(line);
      } else {
        generalGuidelines.push(line);
      }
    }
  }

  return {
    questionRubrics,
    generalGuidelines,
    metadata: {
      questionsWithRubrics: Object.keys(questionRubrics).length
    }
  };
};

export default {
  analyzeQuestionPaper,
  analyzeMarkingScheme
};