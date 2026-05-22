// Intelligent Answer Segmenter - Uses AI to match answers to questions even without clear markers

/**
 * Intelligently segments answer sheet text into individual question answers
 * using AI-based content matching when traditional pattern matching fails
 * 
 * @param {string} answerText - The full answer sheet text
 * @param {Array} questions - Array of question objects from question paper analysis
 * @returns {Array} - Array of answer segments matched to questions
 */
export const intelligentlySegmentAnswers = (answerText, questions) => {
  console.log('🧠 Starting intelligent answer segmentation...');
  console.log(`📝 Answer text length: ${answerText?.length || 0} characters`);
  console.log(`📋 Questions to match: ${questions?.length || 0}`);
  
  if (!answerText || !questions || questions.length === 0) {
    console.warn('⚠️ Missing answer text or questions for intelligent segmentation');
    return [];
  }
  
  const segments = [];
  const lines = answerText.split('\n').map(l => l.trim()).filter(Boolean);
  
  // Strategy 1: Try to find explicit question markers first
  console.log('🔍 Strategy 1: Looking for explicit question markers...');
  const markedSegments = findExplicitMarkers(lines, questions);
  
  if (markedSegments.length >= questions.length * 0.7) {
    console.log(`✅ Found ${markedSegments.length}/${questions.length} questions with explicit markers`);
    return fillMissingSegments(markedSegments, questions);
  }
  
  console.log(`⚠️ Only found ${markedSegments.length}/${questions.length} with explicit markers`);
  console.log('🧠 Strategy 2: Using AI-based content matching...');
  
  // Strategy 2: Use AI-based content matching
  const contentSegments = matchAnswersByContent(answerText, lines, questions);
  
  if (contentSegments.length > 0) {
    console.log(`✅ AI matching found ${contentSegments.length} segments`);
    return contentSegments;
  }
  
  // Strategy 3: Fallback - divide answer text proportionally
  console.log('🔄 Strategy 3: Using proportional division fallback...');
  return divideProportionally(answerText, questions);
};

/**
 * Find answers with explicit question number markers
 */
const findExplicitMarkers = (lines, questions) => {
  const segments = [];
  const patterns = [
    /^Q\.?\s*(\d+)[\s.):\-]/i,
    /^Question\s+(\d+)[\s.):\-]/i,
    /^\((\d+)\)[\s]/,
    /^\[\s*(\d+)\s*\][\s]/,
    /^(\d+)[\s.):\-]/,
    /^QUESTION\s+(\d+)/i,
    /^Ques\.?\s+(\d+)/i,
    /Answer\s+(?:to\s+)?(\d+)/i,
  ];
  
  let currentSegment = null;
  const foundNumbers = new Set();
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let questionNumber = null;
    
    // Try each pattern
    for (const pattern of patterns) {
      const match = line.match(pattern);
      if (match) {
        const num = parseInt(match[1]);
        if (num >= 1 && num <= questions.length && !foundNumbers.has(num)) {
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
      const questionInfo = questions.find(q => q.number === questionNumber);
      
      // Start new segment
      const lineContent = line.replace(/^.*?(\d+)[\s.):\-]*/, '').trim();
      currentSegment = {
        number: questionNumber,
        text: lineContent,
        expectedMarks: questionInfo?.marks || 10,
        section: questionInfo?.section,
        questionText: questionInfo?.text
      };
    } else if (currentSegment) {
      currentSegment.text += ` ${line}`.trim();
    }
  }
  
  // Add final segment
  if (currentSegment && currentSegment.text.trim()) {
    segments.push(currentSegment);
  }
  
  return segments;
};

/**
 * Match answers to questions based on content similarity
 */
const matchAnswersByContent = (fullText, lines, questions) => {
  console.log('🎯 Matching answers by content similarity...');
  
  const segments = [];
  
  // For each question, try to find the most relevant section of the answer
  for (const question of questions) {
    console.log(`\n📝 Processing Q${question.number}: ${question.text?.substring(0, 50)}...`);
    
    // Extract keywords from question
    const questionKeywords = extractKeywords(question.text);
    console.log(`🔑 Keywords: ${questionKeywords.join(', ')}`);
    
    // Find the section of text that best matches this question
    const matchedSection = findBestMatchingSection(fullText, lines, questionKeywords, question.number);
    
    if (matchedSection) {
      segments.push({
        number: question.number,
        text: matchedSection.text,
        expectedMarks: question.marks,
        section: question.section,
        questionText: question.text,
        confidence: matchedSection.confidence
      });
      console.log(`✅ Matched ${matchedSection.text.length} chars (confidence: ${Math.round(matchedSection.confidence * 100)}%)`);
    } else {
      // No match found - create placeholder
      segments.push({
        number: question.number,
        text: `No clear answer found for this question in the answer sheet.`,
        expectedMarks: question.marks,
        section: question.section,
        questionText: question.text,
        confidence: 0.1
      });
      console.log(`⚠️ No match found, using placeholder`);
    }
  }
  
  return segments;
};

/**
 * Extract important keywords from question text
 */
const extractKeywords = (text) => {
  if (!text) return [];
  
  // Remove common words
  const stopWords = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
    'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been',
    'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'should',
    'could', 'may', 'might', 'must', 'can', 'what', 'which', 'who', 'when',
    'where', 'why', 'how', 'explain', 'describe', 'define', 'write', 'list',
    'give', 'state', 'mention', 'discuss', 'elaborate', 'briefly', 'detail'
  ]);
  
  const words = text.toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 3 && !stopWords.has(w));
  
  // Return unique keywords
  return [...new Set(words)];
};

/**
 * Find the section of text that best matches the question keywords
 */
const findBestMatchingSection = (fullText, lines, keywords, questionNumber) => {
  if (keywords.length === 0) {
    // No keywords - try to find by question number or position
    return findByPosition(fullText, lines, questionNumber);
  }
  
  // Create sliding windows of text and score each
  const windowSize = 15; // lines per window
  const windows = [];
  
  for (let i = 0; i < lines.length; i += Math.floor(windowSize / 2)) {
    const windowLines = lines.slice(i, i + windowSize);
    const windowText = windowLines.join(' ');
    
    // Score this window based on keyword matches
    let score = 0;
    const windowLower = windowText.toLowerCase();
    
    for (const keyword of keywords) {
      // Count occurrences of this keyword
      const regex = new RegExp(keyword, 'gi');
      const matches = windowText.match(regex);
      if (matches) {
        score += matches.length * 2; // Weight by frequency
      }
      
      // Bonus for exact word match
      if (windowLower.includes(` ${keyword} `)) {
        score += 1;
      }
    }
    
    if (score > 0) {
      windows.push({
        startLine: i,
        endLine: Math.min(i + windowSize, lines.length),
        text: windowText,
        score: score,
        confidence: Math.min(score / (keywords.length * 2), 1.0)
      });
    }
  }
  
  // Return the highest scoring window
  if (windows.length > 0) {
    windows.sort((a, b) => b.score - a.score);
    return windows[0];
  }
  
  return null;
};

/**
 * Find answer by position (for questions without good keywords)
 */
const findByPosition = (fullText, lines, questionNumber) => {
  // Try to find a section that mentions this question number
  const patterns = [
    new RegExp(`Q\\.?\\s*${questionNumber}[\\s.):\\-]`, 'i'),
    new RegExp(`Question\\s+${questionNumber}[\\s.):\\-]`, 'i'),
    new RegExp(`^${questionNumber}[\\s.):\\-]`, 'm'),
  ];
  
  for (const pattern of patterns) {
    const match = fullText.match(pattern);
    if (match) {
      const startIndex = match.index;
      // Extract text from this point to next question or end
      const remainingText = fullText.substring(startIndex);
      const nextQuestionMatch = remainingText.substring(10).match(/\n\s*(?:Q\.?\s*\d+|Question\s+\d+|\d+[\s.):\-])/i);
      
      const endIndex = nextQuestionMatch ? startIndex + 10 + nextQuestionMatch.index : fullText.length;
      const text = fullText.substring(startIndex, endIndex).trim();
      
      return {
        text: text,
        confidence: 0.7
      };
    }
  }
  
  return null;
};

/**
 * Fill in missing segments with placeholders
 */
const fillMissingSegments = (foundSegments, questions) => {
  const allSegments = [];
  const foundNumbers = new Set(foundSegments.map(s => s.number));
  
  for (const question of questions) {
    const existing = foundSegments.find(s => s.number === question.number);
    if (existing) {
      allSegments.push(existing);
    } else {
      allSegments.push({
        number: question.number,
        text: `No answer provided for this question.`,
        expectedMarks: question.marks,
        section: question.section,
        questionText: question.text
      });
    }
  }
  
  return allSegments.sort((a, b) => a.number - b.number);
};

/**
 * Divide answer text proportionally among questions (last resort fallback)
 */
const divideProportionally = (answerText, questions) => {
  console.log('📊 Dividing answer text proportionally among questions...');
  
  const totalChars = answerText.length;
  const charsPerQuestion = Math.floor(totalChars / questions.length);
  const segments = [];
  
  for (let i = 0; i < questions.length; i++) {
    const question = questions[i];
    const startIndex = i * charsPerQuestion;
    const endIndex = (i === questions.length - 1) ? totalChars : (i + 1) * charsPerQuestion;
    
    const text = answerText.substring(startIndex, endIndex).trim();
    
    segments.push({
      number: question.number,
      text: text || `Section ${i + 1} of answer sheet (proportional division).`,
      expectedMarks: question.marks,
      section: question.section,
      questionText: question.text,
      confidence: 0.3
    });
  }
  
  console.log(`✅ Created ${segments.length} proportional segments`);
  return segments;
};
