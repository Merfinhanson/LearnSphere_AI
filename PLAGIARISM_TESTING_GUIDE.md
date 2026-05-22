# Plagiarism Detection Testing Guide

## Quick Start

The plagiarism detection system is **fully functional and ready to use**. Follow these steps to test it:

---

## Step 1: Prepare Test Files

You need:
- 1 Question Paper (PDF)
- 1 Answer Sheet (PDF) - this will be uploaded twice

Example:
- `Math_QP.pdf` - Question paper
- `Student_Answers.pdf` - Answer sheet (same file, uploaded twice)

---

## Step 2: Upload First Submission

1. Go to **Teacher Dashboard**
2. Click **"Upload Evaluation"** button
3. Fill in:
   - **Subject**: "Mathematics"
   - **Student Name**: "Student A"
   - **Roll Number**: "001"
   - **Question Paper**: Select `Math_QP.pdf`
   - **Answer Sheet**: Select `Student_Answers.pdf`
   - **Rubrics**: (optional)
4. Click **"Submit for Evaluation"**
5. Wait for evaluation to complete (status will show "Completed")

---

## Step 3: Upload Second Submission (Same Answer Sheet)

1. Go to **Teacher Dashboard**
2. Click **"Upload Evaluation"** button again
3. Fill in:
   - **Subject**: "Mathematics" (SAME subject)
   - **Student Name**: "Student B"
   - **Roll Number**: "002"
   - **Question Paper**: Select `Math_QP.pdf` (SAME question paper)
   - **Answer Sheet**: Select `Student_Answers.pdf` (SAME answer sheet)
   - **Rubrics**: (optional)
4. Click **"Submit for Evaluation"**
5. Wait for evaluation to complete

---

## Step 4: Run Plagiarism Analysis

### Option A: Using UI (Recommended)

1. Go to **Teacher Dashboard**
2. Click **"Plagiarism Detection"** button (red button)
3. You should see the plagiarism dashboard
4. Click **"Analyze"** or **"Run Analysis"** button
5. System will compare all submissions
6. Results will show:
   - **High Risk Cases**: 1 (100% match)
   - **Matching Segments**: Entire answer matches
   - **Similarity Score**: 100%

### Option B: Using API

```bash
# Get the evaluation ID from the first submission
# Then call:

POST /api/plagiarism/analyze
Content-Type: application/json
Authorization: Bearer <your_token>

{
  "examId": "<evaluation_id_from_step_2>"
}
```

Response:
```json
{
  "success": true,
  "message": "Advanced plagiarism analysis completed with PDF verification",
  "data": {
    "report_id": "...",
    "summary": {
      "totalComparisons": 1,
      "highRiskCases": 1,
      "mediumRiskCases": 0,
      "lowRiskCases": 0
    },
    "clusters": [
      {
        "students": ["Student A", "Student B"],
        "similarity": 1.0,
        "flagLevel": "High",
        "matchingSegments": [...]
      }
    ]
  }
}
```

---

## Expected Results

When you upload the **same answer sheet twice**:

### Plagiarism Report Should Show:

| Metric | Expected Value |
|--------|-----------------|
| Total Comparisons | 1 |
| High Risk Cases | 1 |
| Similarity Score | 100% (1.0) |
| Flag Level | HIGH |
| Matching Segments | Entire answer matches |

### Dashboard Should Display:

- **High Risk**: 1 case
- **Medium Risk**: 0 cases
- **Low Risk**: 0 cases
- **Flagged Cases**: 1

---

## How Plagiarism Detection Works

### Similarity Calculation:

1. **Exact Match Check** (First)
   - If answers are identical: Score = 100%
   - Flag Level = HIGH

2. **N-gram Analysis** (65% weight)
   - Compares 3-word sequences
   - Detects paraphrasing and reordering

3. **Levenshtein Distance** (35% weight)
   - Measures character-level similarity
   - Detects minor edits

### Thresholds:

| Score | Flag Level | Action |
|-------|-----------|--------|
| ≥ 80% | HIGH | Immediate review recommended |
| 65-79% | MEDIUM | Review for potential plagiarism |
| 50-64% | LOW | Monitor for patterns |
| < 50% | NONE | No action needed |

---

## Troubleshooting

### Issue: "Not enough students for plagiarism analysis"

**Solution**: You need at least 2 submissions for the same exam
- Upload the same answer sheet twice
- Make sure both use the same question paper

### Issue: "Plagiarism report not found"

**Solution**: Run the analysis first
- Go to Plagiarism Detection section
- Click "Analyze" button
- Wait for analysis to complete

### Issue: "0% similarity detected for identical answers"

**Solution**: Check that:
1. Both submissions are for the same exam
2. Answer sheets are actually identical
3. Analysis has completed (check status)
4. Try refreshing the page

---

## Advanced Testing

### Test Different Similarity Levels:

1. **100% Match** (Identical)
   - Upload same file twice
   - Expected: HIGH risk

2. **80-90% Match** (Minor changes)
   - Upload file with small edits
   - Expected: HIGH risk

3. **65-79% Match** (Paraphrased)
   - Upload file with significant rewriting
   - Expected: MEDIUM risk

4. **50-64% Match** (Similar structure)
   - Upload file with different content but similar format
   - Expected: LOW risk

---

## API Endpoints

### Analyze Plagiarism
```
POST /api/plagiarism/analyze
Body: { "examId": "<evaluation_id>" }
```

### Get Report
```
GET /api/plagiarism/report/<examId>
```

### Get All Reports
```
GET /api/plagiarism/reports
```

### Compare Two Students
```
GET /api/plagiarism/compare/<student1>/<student2>/<examId>
```

### Get Dashboard Stats
```
GET /api/plagiarism/dashboard
```

---

## Notes

- Plagiarism detection works **across all students** for the same exam
- System automatically extracts text from PDFs
- Supports multiple file formats: PDF, images, text
- Results are cached for performance
- Each analysis creates a detailed report with matching segments

---

## Support

If plagiarism detection isn't working:

1. Check that you have multiple submissions
2. Verify both submissions are for the same exam
3. Check server logs for errors
4. Run the diagnostic: `node server/diagnosticAndFix.js`
5. Ensure MongoDB is running and connected

