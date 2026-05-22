// Debug script to test question paper analysis with your actual exam

import { analyzeQuestionPaper } from './services/questionPaperAnalyzer.js';

// Sample text from your question paper - exact format
const questionPaperText = `
CONTINUOUS ASSESSMENT TEST-1
Course: ITD 2204 - Software Engineering
Programme: B.Tech - Information Technology
Duration: 90 Minutes
Max Marks: 50

PART A (5 X 2 = 10 MARKS)

1. Sketch the sequential flow of the Waterfall Model.
2. Define process and software process.
3. Why is the elicitation phase important in requirements engineering?
4. What is the purpose of Quality Function Deployment (QFD) in software engineering?
5. How does abstraction help in providing solutions in software design?

PART B (2 X 16 = 32 MARKS)

6. a) (i) Explain the Spiral Model and stakeholder collaboration.
   (ii) Illustrate the prototyping approach and its benefits.
   OR
   b) Discuss the Extreme Programming (XP) process.

7. a) (i) UML Use Case diagram for Online Banking System.
   (ii) Seven distinct tasks of requirements engineering.

PART C (1 X 8 = 8 MARKS)

8. Explain any four software design concepts.
   OR
   Data-centered and data-flow architectural styles.
`;

console.log('🧪 Testing Question Paper Analysis\n');
console.log('=' .repeat(60));

const analysis = analyzeQuestionPaper(questionPaperText);

console.log('\n📊 Analysis Results:');
console.log(`Total Marks: ${analysis.totalMarks}`);
console.log(`Questions Found: ${analysis.questions.length}`);
console.log(`Sections Found: ${analysis.sections.length}`);

console.log('\n📋 Questions Breakdown:');
analysis.questions.forEach(q => {
  console.log(`  Q${q.number}: ${q.text.substring(0, 50)}... [${q.marks} marks]`);
  if (q.section) console.log(`    Section: ${q.section}`);
});

console.log('\n📚 Sections Breakdown:');
analysis.sections.forEach(s => {
  console.log(`  Section ${s.name}: ${s.title}`);
  console.log(`    Total Marks: ${s.totalMarks}`);
  console.log(`    Questions: ${s.questions.length}`);
});

console.log('\n🔍 Metadata:');
console.log(JSON.stringify(analysis.metadata, null, 2));

console.log('\n' + '='.repeat(60));
console.log('✅ Test Complete!\n');