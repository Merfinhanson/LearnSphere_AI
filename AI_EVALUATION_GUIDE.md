# Enhanced AI Evaluation System

## Overview

The Evalora AI system now features a comprehensive question paper analysis engine that fully understands:
- Question structure and numbering
- Marks allocation per question and sub-question
- Section divisions (A, B, C, etc.)
- Detailed marking schemes and rubrics
- Multi-language support

## How It Works

### 1. Question Paper Analysis

The system extracts and analyzes:

```
✅ Question numbers (Q1, Q2, Question 1, 1., etc.)
✅ Marks allocation ([5 marks], (10 points), etc.)
✅ Section headers (Section A, Part B, etc.)
✅ Sub-questions (a), b), i), ii), etc.)
✅ Total marks calculation
```

**Example Detection:**
```
Section A
Q1. Explain photosynthesis. [10 marks]
  a) Define the process [3 marks]
  b) List the stages [7 marks]

Section B
Q2. Describe Newton's laws. [15 marks]
```

**Extracted Structure:**
```json
{
  "sections": [
    {
      "name": "A",
      "questions": [1],
      "totalMarks": 10
    },
    {
      "name": "B",
      "questions": [2],
      "totalMarks": 15
    }
  ],
  "questions": [
    {
      "number": 1,
      "text": "Explain photosynthesis.",
      "marks": 10,
      "section": "A",
      "subQuestions": [
        { "label": "a", "text": "Define the process", "marks": 3 },
        { "label": "b", "text": "List the stages", "marks": 7 }
      ]
    }
  ],
  "totalMarks": 25
}
```

### 2. Marking Scheme Analysis

The system extracts detailed rubrics:

```
✅ Question-specific criteria
✅ Keywords and key concepts
✅ Marks breakdown
✅ General guidelines
```

**Example Rubric:**
```
Q1. Photosynthesis (10 marks)
- Definition must include light energy conversion (3 marks)
- Must mention chlorophyll (2 marks)
- Explain light and dark reactions (5 marks)

General Guidelines:
- Award partial marks for incomplete answers
- Deduct marks for factual errors
```

**Extracted Rubric:**
```json
{
  "questionRubrics": {
    "1": {
      "criteria": [
        "Definition must include light energy conversion",
        "Must mention chlorophyll",
        "Explain light and dark reactions"
      ],
      "keywords": ["light", "energy", "conversion", "chlorophyll", "reactions"],
      "maxMarks": 10
    }
  },
  "generalGuidelines": [
    "Award partial marks for incomplete answers",
    "Deduct marks for factual errors"
  ]
}
```

### 3. Answer Evaluation

The AI evaluates answers using:

**Four Scoring Dimensions:**
1. **Completeness** (0-100): Length, sentence count, word count
2. **Correctness** (0-100): Keyword matching against rubric
3. **Clarity** (0-100): Sentence structure, punctuation
4. **Depth** (0-100): Use of connectors, examples, reasoning

**Enhanced Features:**
- Uses actual marks from question paper (not fixed 20 marks)
- Matches against question-specific rubric criteria
- Provides detailed score breakdown
- Supports multiple languages (English, Hindi, Tamil, Arabic, Chinese)

**Scoring Formula:**
```
Average Score = (Completeness + Correctness + Clarity + Depth) / 4
Obtained Marks = (Average Score / 100) × Question Max Marks
```

**Bonus Points:**
- +20% for matching question-specific criteria
- Higher correctness score for keyword-rich answers

## API Usage

### Upload for Evaluation

```javascript
POST /api/evaluate

FormData:
- questionPaper: File (PDF/Image)
- rubrics: File (PDF/Image/Text)
- answerSheet: File (PDF/Image)
- subject: String
- studentName: String (optional)
- studentRollNo: String (optional)

Response:
{
  "success": true,
  "data": {
    "evaluationId": "...",
    "status": "pending",
    "message": "Evaluation submitted — processing started"
  }
}
```

### Check Status

```javascript
GET /api/evaluate/status/:evaluationId

Response:
{
  "success": true,
  "data": {
    "status": "completed",
    "result": {
      "obtainedMarks": 75,
      "totalMarks": 100,
      "percentage": 75,
      "confidence": 0.87
    }
  }
}
```

### Get Detailed Results

```javascript
GET /api/teacher/results/:resultId

Response:
{
  "success": true,
  "data": {
    "obtainedMarks": 75,
    "totalMarks": 100,
    "percentage": 75,
    "questionWiseData": [
      {
        "questionNumber": 1,
        "questionText": "Explain photosynthesis...",
        "marks": 8,
        "totalMarks": 10,
        "section": "A",
        "detailedScores": {
          "completeness": 85,
          "correctness": 75,
          "clarity": 80,
          "depth": 70
        },
        "mistakes": ["Answer lacks depth"],
        "suggestions": ["Include supporting examples"]
      }
    ],
    "questionPaperAnalysis": {
      "totalMarks": 100,
      "questionCount": 5,
      "sectionCount": 2,
      "sections": [
        { "name": "A", "totalMarks": 40 },
        { "name": "B", "totalMarks": 60 }
      ]
    }
  }
}
```

## Supported File Formats

- **PDF**: Text-based and scanned (OCR)
- **Images**: PNG, JPG, JPEG, GIF (OCR with Tesseract)
- **Text**: Plain text files

## Multi-Language Support

The system automatically detects and evaluates answers in:
- English
- Hindi (Devanagari script)
- Tamil (Tamil script)
- Arabic (Arabic script)
- Chinese (Chinese characters)

Language-specific criteria adjust:
- Minimum length requirements
- Sentence separators
- Word separators
- Depth indicators

## Confidence Scoring

Each evaluation includes a confidence score (0-1):
- **0.9-1.0**: High confidence, minimal review needed
- **0.7-0.9**: Good confidence, spot check recommended
- **0.5-0.7**: Moderate confidence, review suggested
- **<0.5**: Low confidence, manual review required

## Error Handling

The system gracefully handles:
- Missing or corrupted files
- OCR failures
- Undetected question patterns
- Missing marking schemes

Fallback behaviors:
- Default marks allocation if not detected
- Neutral scoring without rubrics
- Manual review flags for failed evaluations

## Performance

- **OCR Speed**: ~2-5 seconds per page
- **Analysis Speed**: <1 second per document
- **Evaluation Speed**: ~0.5 seconds per question
- **Total Pipeline**: ~10-30 seconds for typical exam

## Best Practices

### For Question Papers:
1. Use clear question numbering (Q1, Q2, etc.)
2. Explicitly state marks: [10 marks] or (5 points)
3. Use section headers: Section A, Part B
4. Number sub-questions: a), b), i), ii)

### For Marking Schemes:
1. Match question numbers to paper
2. List specific criteria with bullet points
3. Include keywords and key concepts
4. Specify marks breakdown

### For Answer Sheets:
1. Clear handwriting or typed text
2. Question numbers visible
3. Good image quality (if scanned)
4. Adequate lighting (for photos)

## Troubleshooting

**Low marks despite good answer:**
- Check if rubric keywords match answer terminology
- Verify question paper marks were detected correctly
- Review detailed score breakdown

**Questions not detected:**
- Ensure clear question numbering
- Check OCR quality
- Verify file format compatibility

**Incorrect total marks:**
- Manually verify marks in question paper
- Check for detection errors in logs
- System defaults to 100 if detection fails

## Future Enhancements

- [ ] AI-powered answer generation for comparison
- [ ] Plagiarism detection
- [ ] Handwriting quality assessment
- [ ] Diagram/equation recognition
- [ ] Teacher feedback integration
- [ ] Student performance trends
- [ ] Automated report generation
