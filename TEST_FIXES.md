# Testing Guide - Student Names & Plagiarism Fixes

## Quick Test (5 minutes)

### Step 1: Restart Server
```bash
cd Evalora-AI-main/server
npm start
```

### Step 2: Test Student Names
1. Go to Teacher Upload page
2. Upload evaluation with:
   - **Student Name**: "John Doe" (or any name)
   - **Roll Number**: "001"
   - Question Paper: Any PDF
   - Answer Sheet: Any PDF
3. Wait for evaluation to complete
4. Go to Teacher Dashboard
5. Check Results section

**Expected**: Student name shows as "John Doe" (NOT "Unknown")

### Step 3: Test Plagiarism Detection
1. Create 2 evaluations with **IDENTICAL** answer sheets
2. Go to Plagiarism Detection
3. Click "Analyze"
4. Wait for results

**Expected**: 
- ✅ 100% similarity detected
- ✅ Flagged as "High" risk
- ✅ Shows as likely plagiarism

---

## Detailed Testing

### Test Case 1: Student Name Display

**Objective**: Verify student names show correctly in dashboard

**Setup**:
```
Student Name: "Alice Smith"
Roll Number: "240001"
Subject: "Mathematics"
```

**Steps**:
1. Upload evaluation with above details
2. Wait for processing
3. Go to Teacher Dashboard
4. Find the result in "Recent Evaluations"

**Verification**:
- [ ] Student name displays as "Alice Smith"
- [ ] Roll number displays as "240001"
- [ ] Not showing "Unknown"
- [ ] Not showing "Unassigned"

**Pass Criteria**: Student name visible and correct

---

### Test Case 2: Identical Answers Detection

**Objective**: Verify plagiarism detection catches identical answers

**Setup**:
```
Student 1: "John Doe" - Answer: "Photosynthesis is the process..."
Student 2: "Jane Doe" - Answer: "Photosynthesis is the process..." (SAME)
```

**Steps**:
1. Create 2 evaluations with identical answers
2. Go to Plagiarism Detection
3. Select the exam
4. Click "Analyze"
5. Wait for results

**Verification**:
- [ ] Similarity shows 100% or 95%+
- [ ] Flag level is "High"
- [ ] Case appears in "High Risk Cases"
- [ ] Matching segments show entire answer

**Pass Criteria**: Identical answers flagged as High risk

---

### Test Case 3: Similar Answers Detection

**Objective**: Verify plagiarism detection catches similar answers

**Setup**:
```
Student 1: "John Doe" - Answer: "Photosynthesis is the process of converting light energy into chemical energy using chlorophyll"
Student 2: "Jane Doe" - Answer: "Photosynthesis is the process of converting light energy into chemical energy using chlorophyll molecules"
```

**Steps**:
1. Create 2 evaluations with similar answers
2. Go to Plagiarism Detection
3. Select the exam
4. Click "Analyze"
5. Wait for results

**Verification**:
- [ ] Similarity shows 80%+
- [ ] Flag level is "High" or "Medium"
- [ ] Case appears in results
- [ ] Matching segments identified

**Pass Criteria**: Similar answers flagged appropriately

---

### Test Case 4: Different Answers (No False Positives)

**Objective**: Verify no false positives for different answers

**Setup**:
```
Student 1: "John Doe" - Answer: "Photosynthesis is the process..."
Student 2: "Jane Doe" - Answer: "Respiration is the process of breaking down glucose..."
```

**Steps**:
1. Create 2 evaluations with different answers
2. Go to Plagiarism Detection
3. Select the exam
4. Click "Analyze"
5. Wait for results

**Verification**:
- [ ] Similarity shows <50%
- [ ] Flag level is "None" or "Low"
- [ ] Case does NOT appear in High/Medium risk
- [ ] No false positive

**Pass Criteria**: Different answers not flagged

---

### Test Case 5: Multiple Students

**Objective**: Verify system handles multiple students correctly

**Setup**:
```
Student 1: "Alice" - Answer: "Answer A"
Student 2: "Bob" - Answer: "Answer A" (SAME as Alice)
Student 3: "Charlie" - Answer: "Answer B" (Different)
Student 4: "Diana" - Answer: "Answer A" (SAME as Alice & Bob)
```

**Steps**:
1. Create 4 evaluations as above
2. Go to Plagiarism Detection
3. Select the exam
4. Click "Analyze"
5. Wait for results

**Verification**:
- [ ] Alice vs Bob: 100% similarity (High)
- [ ] Alice vs Charlie: <50% similarity (None)
- [ ] Alice vs Diana: 100% similarity (High)
- [ ] Bob vs Diana: 100% similarity (High)
- [ ] Cluster detected: Alice, Bob, Diana

**Pass Criteria**: All comparisons correct, cluster detected

---

## Server Log Verification

### What to Look For

#### Student Name Fix
```
✅ Got student name from metadata: John Doe
```

#### Plagiarism Detection - Exact Match
```
🎯 EXACT MATCH DETECTED!
📊 Similarity calculation: N-gram=100%, Levenshtein=100%, Combined=100%, Flag=High
```

#### Plagiarism Detection - Similar
```
📊 Similarity calculation: N-gram=85%, Levenshtein=80%, Combined=83%, Flag=High
```

#### Plagiarism Detection - Different
```
📊 Similarity calculation: N-gram=30%, Levenshtein=35%, Combined=32%, Flag=None
```

---

## Troubleshooting

### Issue: Student name still shows "Unknown"

**Check**:
1. Did you provide student name during upload?
2. Is the name being saved in evaluation metadata?
3. Check server logs for: "Got student name from metadata"

**Solution**:
- Verify student name is entered in upload form
- Check database: `db.evaluations.findOne({}).metadata.studentName`
- Restart server and try again

### Issue: Plagiarism not detecting identical answers

**Check**:
1. Are the answers truly identical?
2. Check server logs for similarity calculation
3. Verify both students have answers for same question

**Solution**:
- Ensure answers are exactly the same
- Check for extra spaces or formatting differences
- Verify question numbers match
- Check server logs for detailed similarity breakdown

### Issue: Too many false positives

**Check**:
1. Are thresholds too low?
2. Are students using same textbook?
3. Are questions too similar?

**Solution**:
- Review flagged cases manually
- Adjust thresholds if needed (contact admin)
- Check question design
- Document patterns

### Issue: Analysis taking too long

**Check**:
1. How many students?
2. Server resources?
3. Network speed?

**Solution**:
- Wait for completion (1-2 min per 25 students)
- Check server logs for progress
- Verify PDFs are readable
- Try with fewer students first

---

## Test Results Template

### Test Date: _______________
### Tester: _______________

| Test Case | Status | Notes |
|-----------|--------|-------|
| Student Names Display | ☐ Pass ☐ Fail | |
| Identical Answers | ☐ Pass ☐ Fail | |
| Similar Answers | ☐ Pass ☐ Fail | |
| Different Answers | ☐ Pass ☐ Fail | |
| Multiple Students | ☐ Pass ☐ Fail | |

### Overall Result: ☐ PASS ☐ FAIL

### Issues Found:
1. 
2. 
3. 

### Recommendations:
1. 
2. 
3. 

---

## Success Criteria

All of the following must be true:

✅ Student names display correctly (not "Unknown")
✅ Identical answers detected as 100% similarity
✅ Similar answers detected as High/Medium risk
✅ Different answers not flagged (no false positives)
✅ Multiple students handled correctly
✅ Clusters detected for suspicious groups
✅ Server logs show correct calculations
✅ No errors in console

---

## Performance Benchmarks

### Expected Times
- 2 students: <1 minute
- 5 students: 1-2 minutes
- 10 students: 2-3 minutes
- 25 students: 3-5 minutes

### If Slower
- Check server resources
- Verify network speed
- Check PDF file sizes
- Review server logs

---

## Sign-Off

Once all tests pass:

**Tested By**: _______________
**Date**: _______________
**Status**: ☐ Ready for Production ☐ Needs More Work

**Comments**:
_________________________________
_________________________________
_________________________________

---

## Quick Checklist

Before declaring success:

- [ ] Restarted server
- [ ] Tested student names
- [ ] Tested identical answers
- [ ] Tested similar answers
- [ ] Tested different answers
- [ ] Tested multiple students
- [ ] Checked server logs
- [ ] No errors in console
- [ ] All tests passed
- [ ] Ready for production

---

**Good luck with testing!** 🚀

If you encounter any issues, check the troubleshooting section or review the FIXES_APPLIED.md document.
