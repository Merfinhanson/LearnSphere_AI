// Test script for question paper analyzer

import { analyzeQuestionPaper, analyzeMarkingScheme } from './services/questionPaperAnalyzer.js';

// Sample question paper
const sampleQuestionPaper = `
Mathematics Final Exam
Total Marks: 100

Section A - Short Answer Questions

Q1. Define a prime number and give three examples. [5 marks]

Q2. Solve the equation: 2x + 5 = 15 [5 marks]

Q3. Calculate the area of a circle with radius 7cm. [5 marks]

Section B - Long Answer Questions

Q4. Explain the Pythagorean theorem with proof. [15 marks]
  a) State the theorem [3 marks]
  b) Provide mathematical proof [8 marks]
  c) Give a real-world application [4 marks]

Q5. Solve the following system of equations: [20 marks]
    2x + 3y = 12
    4x - y = 5
`;

// Sample marking scheme
const sampleMarkingScheme = `
Marking Scheme - Mathematics Final Exam

Q1. Prime Number Definition (5 marks)
- Correct definition: number divisible only by 1 and itself (2 marks)
- Three valid examples: 2, 3, 5, 7, 11, etc. (3 marks)
- Deduct 1 mark for each incorrect example

Q2. Linear Equation (5 marks)
- Correct rearrangement: 2x = 10 (2 marks)
- Correct solution: x = 5 (3 marks)
- Award partial marks for correct method even if calculation error

Q4. Pythagorean Theorem (15 marks)
- Theorem statement: a² + b² = c² (3 marks)
- Proof must include geometric or algebraic approach (8 marks)
- Real-world example with calculation (4 marks)

General Guidelines:
- Award partial marks for incomplete but correct work
- Deduct marks for calculation errors
- Require clear working and explanations
`;

console.log('🧪 Testing Question Paper Analyzer\n');
console.log('=' .repeat(60));

// Test question paper analysis
console.log('\n📄 Analyzing Question Paper...\n');
const qpAnalysis = analyzeQuestionPaper(sampleQuestionPaper);

console.log('Results:');
console.log(`  Total Marks: ${qpAnalysis.totalMarks}`);
console.log(`  Questions Found: ${qpAnalysis.questions.length}`);
console.log(`  Sections Found: ${qpAnalysis.sections.length}`);
console.log(`  Has Sub-questions: ${qpAnalysis.metadata.hasSubQuestions}`);

console.log('\n📋 Questions Breakdown:');
qpAnalysis.questions.forEach(q => {
  console.log(`  Q${q.number}: ${q.text.substring(0, 50)}... [${q.marks} marks]`);
  if (q.section) console.log(`    Section: ${q.section}`);
  if (q.subQuestions.length > 0) {
    q.subQuestions.forEach(sub => {
      console.log(`      ${sub.label}) ${sub.text.substring(0, 40)}... [${sub.marks} marks]`);
    });
  }
});

console.log('\n📚 Sections Breakdown:');
qpAnalysis.sections.forEach(s => {
  console.log(`  Section ${s.name}: ${s.title}`);
  console.log(`    Total Marks: ${s.totalMarks}`);
  console.log(`    Questions: ${s.questions.length}`);
});

// Test marking scheme analysis
console.log('\n' + '='.repeat(60));
console.log('\n📝 Analyzing Marking Scheme...\n');
const msAnalysis = analyzeMarkingScheme(sampleMarkingScheme);

console.log('Results:');
console.log(`  Questions with Rubrics: ${Object.keys(msAnalysis.questionRubrics).length}`);
console.log(`  General Guidelines: ${msAnalysis.generalGuidelines.length}`);

console.log('\n📋 Question-Specific Rubrics:');
Object.entries(msAnalysis.questionRubrics).forEach(([qNum, rubric]) => {
  console.log(`  Q${qNum}:`);
  console.log(`    Max Marks: ${rubric.maxMarks}`);
  console.log(`    Criteria: ${rubric.criteria.length}`);
  rubric.criteria.forEach(c => {
    console.log(`      - ${c.substring(0, 60)}...`);
  });
  console.log(`    Keywords: ${rubric.keywords.slice(0, 5).join(', ')}...`);
});

console.log('\n📜 General Guidelines:');
msAnalysis.generalGuidelines.forEach(g => {
  console.log(`  - ${g}`);
});

console.log('\n' + '='.repeat(60));
console.log('\n✅ Test Complete!\n');
