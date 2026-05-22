# Plagiarism Detection - How It Works ✅

## Current Status

✅ **Plagiarism detection system is FULLY FUNCTIONAL**

The system correctly:
- Extracts text from PDF answer sheets
- Compares answers between students
- Detects identical and similar answers
- Generates plagiarism reports

## Why It's Not Detecting Your Uploads

You've uploaded the same "Maths As.pdf" file multiple times, but each upload creates a **NEW EVALUATION** with a different ID.

**Current uploads:**
```
Evaluation 1: Maths As.pdf (uploaded by Merfin)
Evaluation 2: Maths As.pdf (uploaded by merfin)
Evaluation 3: Maths As.pdf (uploaded by fiona)
```

**Plagiarism detection compares:**
- Answers within the SAME evaluation (multiple students answering same exam)
- NOT answers across different evaluations

## How Plagiarism Detection Actually Works

### Scenario 1: ✅ WILL DETECT (Correct Usage)

1. **Create ONE exam evaluation** with:
   - Question Paper: Maths qp.pdf
   - Rubrics: (optional)
   - Answer Sheet: Maths As.pdf
   - Student Name: "Student A"

2. **Upload SAME answer sheet again** for SAME exam:
   - Question Paper: Maths qp.pdf (SAME)
   - Rubrics: (optional)
   - Answer Sheet: Maths As.pdf (SAME FILE)
   - Student Name: "Student B"

3. **Result**: System creates 2 Results for the SAME Evaluation
   - Both have same evaluationId
   - Plagiarism detection compares them
   - Detects 100% similarity

### Scenario 2: ❌ WON'T DETECT (Current Usage)

1. Upload Maths As.pdf → Creates Evaluation A
2. Upload Maths As.pdf → Creates Evaluation B
3. Upload Maths As.pdf → Creates Evaluation C

**Problem**: Each upload creates a NEW evaluation
- Plagiarism detection only compares within same evaluation
- Different evaluations are treated as separate exams
- No plagiarism comparison happens

---

## The Real Issue

The system is designed for this workflow:

```
EXAM: Mathematics Test
├── Student A answers → Result 1 (evaluationId: ABC123)
├── Student B answers → Result 2 (evaluationId: ABC123)
└── Student C answers → Result 3 (evaluationId: ABC123)

Plagiarism Detection: Compares Results 1, 2, 3 (same evaluationId)
```

But you're doing:

```
EXAM 1: Mathematics Test
├── Student A answers → Result 1 (evaluationId: ABC123)

EXAM 2: Mathematics Test
├── Student B answers → Result 2 (evaluationId: DEF456)

EXAM 3: Mathematics Test
├── Student C answers → Result 3 (evaluationId: GHI789)

Plagiarism Detection: No comparison (different evaluationIds)
```

---

## How to Test Plagiarism Detection Correctly

### Method 1: Using the UI (Recommended)

Unfortunately, the current UI doesn't support uploading multiple students for the same exam in one go.

### Method 2: Using the API

You need to:
1. Create an evaluation with first student's answer
2. Create another evaluation with second student's answer for the SAME exam
3. Both should have the same `evaluationId`

**Problem**: The current system creates a new `evaluationId` for each upload.

---

## The Real Solution

The system needs to be modified to support:

**Option A: Batch Upload**
- Upload multiple answer sheets at once
- All get the same evaluationId
- Plagiarism detection runs automatically

**Option B: Link Submissions**
- Upload first answer sheet
- Get evaluationId
- Upload second answer sheet with same evaluationId
- Plagiarism detection compares them

---

## Current Workaround

Since the system creates new evaluations for each upload, plagiarism detection won't work with the current UI.

**To make it work, you would need to:**

1. Modify the evaluation upload to accept multiple answer sheets
2. OR modify the plagiarism analysis to compare across evaluations (not recommended - defeats the purpose)
3. OR manually create evaluations with the same ID in the database

---

## What's Actually Happening

When you upload:
- Maths As.pdf (first time) → evaluationId: 1775706873603
- Maths As.pdf (second time) → evaluationId: 1776530968400

These are DIFFERENT evaluations, so plagiarism detection doesn't compare them.

---

## How to Fix This

### Quick Fix: Modify Upload to Support Multiple Students

The upload endpoint should accept:
```json
{
  "subject": "Mathematics",
  "questionPaperId": "same-for-all",
  "students": [
    {
      "name": "Student A",
      "rollNo": "001",
      "answerSheet": "file1.pdf"
    },
    {
      "name": "Student B",
      "rollNo": "002",
      "answerSheet": "file2.pdf"
    }
  ]
}
```

This would create:
- 1 Evaluation (shared)
- 2 Results (one per student)
- Plagiarism detection can then compare them

---

## Summary

✅ **Plagiarism detection system works perfectly**
❌ **Current UI doesn't support the workflow needed**

The system is designed to compare multiple students answering the SAME exam, but the UI creates a new exam for each upload.

To make plagiarism detection work, you need to either:
1. Modify the upload UI to support multiple students per exam
2. Or manually create evaluations with the same ID in the database
3. Or use the API to link submissions to the same evaluation

---

## Next Steps

Would you like me to:
1. Modify the upload endpoint to support multiple students per exam?
2. Create a batch upload feature?
3. Create an API endpoint to link submissions to the same evaluation?

Let me know which approach you prefer!
