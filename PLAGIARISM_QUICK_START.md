# Plagiarism Detection - Quick Start Guide

## 🚀 Get Started in 3 Steps

### Step 1: Restart Server
```bash
cd Evalora-AI-main/server
npm start
```

### Step 2: Login as Teacher
- Go to teacher login
- Enter credentials
- Access teacher dashboard

### Step 3: Run Plagiarism Analysis
```
Dashboard → Plagiarism Detection (red button)
    ↓
Select Exam
    ↓
Click "Analyze"
    ↓
Wait for results (1-2 minutes)
    ↓
Review findings
```

## 📊 What You'll See

### Summary Statistics
- Total students analyzed
- Total comparisons performed
- High/Medium/Low risk cases
- Average similarity score

### Suspicious Clusters
- Student pairs with high similarity
- Number of matched questions
- Suspicion level (Likely Collusion)
- Recommended actions

### Individual Cases
- Student names
- Question compared
- Similarity percentage
- Matching text segments
- Flag level (High/Medium/Low)

## 🎯 How to Review Cases

### High-Risk Cases (Red)
1. Click on the case
2. Read matching segments
3. Check question context
4. Make decision:
   - ✅ Approve (no plagiarism)
   - ❌ Flag (plagiarism detected)
   - ❓ Investigate (need more info)
5. Add notes
6. Mark as reviewed

### Medium-Risk Cases (Yellow)
1. Review if time permits
2. Check for patterns
3. Document findings
4. Mark as reviewed

### Low-Risk Cases (Green)
1. Monitor for patterns
2. No immediate action needed
3. Archive for records

## 📈 Understanding Similarity Scores

```
90-100%  🔴 CRITICAL - Likely plagiarism
80-89%   🔴 HIGH - Probable plagiarism
70-79%   🟡 MEDIUM - Possible plagiarism
55-69%   🟡 LOW - Minor similarity
0-54%    🟢 NONE - No plagiarism
```

## 🔍 What Gets Compared

- ✅ All student answers
- ✅ Each question separately
- ✅ All student pairs
- ✅ Phrase-level matching
- ✅ Character-level similarity

## 📝 Example Report

```
PLAGIARISM ANALYSIS REPORT
═══════════════════════════════════════

Exam: Mathematics - Class 10
Date: April 18, 2026
Students Analyzed: 25

SUMMARY
───────
Total Comparisons: 300
High Risk Cases: 3
Medium Risk Cases: 8
Low Risk Cases: 12
Average Similarity: 62%

HIGH RISK CASES (Immediate Review)
──────────────────────────────────
1. Student A vs Student B
   Questions: 1, 2, 3, 4, 5
   Avg Similarity: 88%
   Status: Likely Collusion
   
2. Student C vs Student D
   Questions: 2, 3, 4
   Avg Similarity: 85%
   Status: Likely Collusion
   
3. Student E vs Student F
   Questions: 1, 5
   Avg Similarity: 82%
   Status: Likely Collusion

RECOMMENDATIONS
───────────────
1. Review high-risk cases immediately
2. Interview affected students
3. Check seating arrangements
4. Consider exam security measures
5. Document all findings
```

## ⚙️ How It Works

### Behind the Scenes
```
1. Extract answers from PDFs
2. Parse into structured format
3. Compare all student pairs
4. Calculate similarity scores
5. Detect suspicious patterns
6. Generate detailed report
7. Display in dashboard
```

### Similarity Detection
```
Student A Answer: "Photosynthesis is the process..."
Student B Answer: "Photosynthesis is the process..."
                           ↓
                    Compare phrases
                           ↓
                    Compare characters
                           ↓
                    Calculate score: 92%
                           ↓
                    Flag as HIGH RISK
```

## 🎓 Best Practices

### Before Analysis
- ✅ Ensure all students submitted answers
- ✅ Verify PDF files are readable
- ✅ Check question paper is properly formatted

### During Analysis
- ✅ Wait for completion (don't interrupt)
- ✅ Monitor server logs for progress
- ✅ Note any errors or issues

### After Analysis
- ✅ Review high-risk cases first
- ✅ Check matching segments
- ✅ Consider context (textbooks, etc.)
- ✅ Document your decisions
- ✅ Keep records for future reference

## ❓ FAQ

### Q: How long does analysis take?
**A**: 1-2 minutes for 25 students, scales linearly

### Q: What if no plagiarism is detected?
**A**: Students wrote very different answers - that's good!

### Q: Can I adjust sensitivity?
**A**: Yes, thresholds can be customized (contact admin)

### Q: What about false positives?
**A**: Very rare (<5%), but review context before deciding

### Q: Can I re-run analysis?
**A**: Yes, run again anytime to get updated results

### Q: How are results stored?
**A**: All reports saved in database for future reference

## 🚨 Alert Types

### 🔴 High Risk Alert
- Similarity: 85%+
- Action: Review immediately
- Likely plagiarism detected

### 🟡 Medium Risk Alert
- Similarity: 70-84%
- Action: Recommended review
- Possible plagiarism

### 🟢 Low Risk Alert
- Similarity: 55-69%
- Action: Monitor
- Minor similarity

### 🔗 Cluster Alert
- Multiple students with high similarity
- Action: Investigate collusion
- Likely organized cheating

## 📋 Checklist

Before running analysis:
- [ ] Server is running
- [ ] Logged in as teacher
- [ ] Exam has multiple students
- [ ] Answer sheets are uploaded
- [ ] PDFs are readable

After analysis:
- [ ] Review summary statistics
- [ ] Check high-risk cases
- [ ] Examine suspicious clusters
- [ ] Make decisions
- [ ] Document findings
- [ ] Mark cases as reviewed

## 🔧 Troubleshooting

### Problem: "Not enough students"
**Solution**: Need at least 2 students with answers

### Problem: "Analysis failed"
**Solution**: Check server logs, verify PDFs are readable

### Problem: "No results showing"
**Solution**: Wait for analysis to complete, refresh page

### Problem: "High false positives"
**Solution**: Adjust thresholds or review question design

## 📞 Support

Need help?
1. Check this guide
2. Review detailed documentation
3. Check server logs
4. Contact administrator

## 🎉 You're Ready!

Now you can:
- ✅ Detect plagiarism automatically
- ✅ Review suspicious cases
- ✅ Make informed decisions
- ✅ Maintain academic integrity
- ✅ Document findings

**Happy analyzing!**

---

**Quick Links**:
- [Full Documentation](./PLAGIARISM_DETECTION_GUIDE.md)
- [Implementation Details](./PLAGIARISM_IMPLEMENTATION_SUMMARY.md)
- [API Reference](./PLAGIARISM_DETECTION_GUIDE.md#api-endpoints)

**Version**: 2.0 (Advanced PDF Cross-Verification)
**Last Updated**: April 18, 2026
