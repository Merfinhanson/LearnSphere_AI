// Test the question paper analyzer with CBSE format
import { analyzeQuestionPaper } from './services/questionPaperAnalyzer.js';

const testCBSEFormat = `
CBSE
COMPUTER SCIENCE (083)
CLASS XII
Time: 3 hours                                Maximum Marks: 70

PART A (21 × 1 = 21 MARKS)

1. State whether the following statement is True or False:
   "Python is a case sensitive language"

2. What will be the output of the following code?
   s = "programming"
   print(s[2:5])

3. Which of the following is not a valid Python data type?
   a) list  b) tuple  c) array  d) dictionary

4. What is the output of: print(10 // 3)
   a) 3.33  b) 3  c) 4  d) 3.0

5. Which SQL command is used to remove a table?
   a) DELETE  b) REMOVE  c) DROP  d) CLEAR

PART B (7 × 2 = 14 MARKS)

22. Differentiate between mutable and immutable data types in Python.

23. Find and correct the error in the following code:
    def calculate():
        x = 10
        y = 20
        return x + y
    print(calculate)

24. Write the output of the following:
    L = [1, 2, 3, 4, 5]
    print(L[1:4])
    print(L[::-1])

PART C (3 × 3 = 9 MARKS)

29. Write a Python function to count the number of lines in a text file.

30. Write a program to implement a stack using list.

PART D (4 × 4 = 16 MARKS)

32. Consider the following table ORDERS:
    Write SQL queries for:
    (i) Display all records sorted by price
    (ii) Count total number of orders

PART E (2 × 5 = 10 MARKS)

36. Explain file handling in Python with examples.

37. Draw a network topology diagram and explain its components.
`;

console.log('🧪 Testing CBSE Question Paper Analysis...\n');

const result = analyzeQuestionPaper(testCBSEFormat);

console.log('📊 Analysis Results:');
console.log(`   Questions detected: ${result.questions.length}`);
console.log(`   Total marks: ${result.totalMarks}`);
console.log(`   Sections: ${result.sections.length}`);

console.log('\n📝 Questions found:');
result.questions.forEach(q => {
  console.log(`   Q${q.number}: ${q.marks} marks (Section ${q.section || 'None'})`);
});

console.log('\n📚 Sections found:');
result.sections.forEach(s => {
  console.log(`   ${s.name}: ${s.questionsCount} questions × ${s.marksPerQuestion} = ${s.totalMarks} marks`);
});

console.log('\n🎯 Expected vs Actual:');
console.log(`   Expected: 37 questions, 70 marks`);
console.log(`   Detected: ${result.questions.length} questions, ${result.totalMarks} marks`);

if (result.questions.length >= 30 && result.totalMarks === 70) {
  console.log('✅ Analyzer working correctly!');
} else {
  console.log('❌ Analyzer needs more fixes');
}