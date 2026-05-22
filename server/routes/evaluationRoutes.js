import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import Evaluation from '../models/Evaluation.js';
import Result from '../models/Result.js';
import { runEvaluationPipelineAsync } from '../services/pipelineService.js';
import { findOrCreateStudent } from '../services/studentLookupService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, '../uploads');
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${uniqueSuffix}-${file.originalname}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|png|jpg|jpeg|gif|txt/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype) || file.mimetype === 'text/plain';
    if (mimetype && extname) return cb(null, true);
    cb(new Error('Invalid file type. Allowed: pdf, png, jpg, jpeg, gif, txt'));
  },
});

// POST /api/evaluate — upload files and start pipeline
router.post('/', upload.fields([
  { name: 'questionPaper', maxCount: 1 },
  { name: 'rubrics', maxCount: 1 },
  { name: 'answerSheet', maxCount: 1 },
]), async (req, res) => {
  try {
    if (!req.files?.questionPaper || !req.files?.answerSheet) {
      return res.status(400).json({
        success: false,
        message: 'Question Paper and Answer Sheet are required',
        code: 'MISSING_FILES',
      });
    }

    const { subject, studentName, studentRollNo } = req.body;
    if (!subject?.trim()) {
      return res.status(400).json({ success: false, message: 'Subject is required', code: 'MISSING_FIELD' });
    }

    // Resolve teacher ID — req.user.id may be a mock string, not a valid ObjectId
    let teacherId = null;
    try {
      const mongoose = (await import('mongoose')).default;
      if (mongoose.Types.ObjectId.isValid(req.user.id)) {
        teacherId = req.user.id;
      }
    } catch (_) {}

    // Find or create student
    let student = null;
    if (studentName?.trim() || studentRollNo?.trim()) {
      try {
        student = await findOrCreateStudent(studentName, studentRollNo);
        console.log(`🔗 Student linking result:`, {
          found: !!student,
          studentId: student?._id,
          name: student?.name,
          rollNumber: student?.rollNumber,
          email: student?.email
        });
      } catch (err) {
        console.warn('Student lookup failed (non-fatal):', err.message);
      }
    }

    // Use rubrics file if provided, otherwise create a default rubrics file
    let rubricsPath = null;
    if (req.files?.rubrics) {
      rubricsPath = req.files.rubrics[0].path;
    } else {
      // Create a default rubrics content
      const fs = (await import('fs')).default;
      const path = (await import('path')).default;
      const defaultRubrics = `Default Evaluation Rubrics for ${subject}

Marking Scheme:
- Accuracy and correctness of answers
- Completeness of solutions
- Clarity of presentation
- Proper methodology and approach
- Use of appropriate formulas/concepts

Grading Scale:
- 90-100%: Excellent
- 80-89%: Very Good  
- 70-79%: Good
- 60-69%: Satisfactory
- Below 60%: Needs Improvement

Note: This is a default rubric as no specific rubrics were provided.`;

      const uploadDir = process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads');
      const defaultRubricsPath = path.join(uploadDir, `default-rubrics-${Date.now()}.txt`);
      fs.writeFileSync(defaultRubricsPath, defaultRubrics);
      rubricsPath = defaultRubricsPath;
      console.log('📝 Created default rubrics file:', defaultRubricsPath);
    }

    // Ensure student name is properly set
    const finalStudentName = studentName?.trim() || student?.name?.trim() || 'Unassigned';
    const finalStudentRollNo = studentRollNo?.trim() || student?.rollNumber?.trim() || '';

    const evaluation = new Evaluation({
      teacherId,
      studentId: student?._id || null,
      subject: subject.trim(),
      questionPaperPath: req.files.questionPaper[0].path,
      rubricsPath: rubricsPath,
      answerSheetPath: req.files.answerSheet[0].path,
      totalMarks: 100,
      status: 'pending',
      metadata: {
        fileName: req.files.answerSheet[0].originalname,
        fileSize: req.files.answerSheet[0].size,
        uploadedAt: new Date(),
        studentName: finalStudentName,
        studentRollNo: finalStudentRollNo,
      },
    });

    await evaluation.save();
    console.log(`📋 Evaluation created: ${evaluation._id} for "${subject}"`);
    
    if (student) {
      console.log(`✅ Evaluation linked to student: ${student.name} (${student.email}) - Roll: ${student.rollNumber}`);
    } else {
      console.log(`⚠️ No student account found/created for: ${studentName} (${studentRollNo})`);
    }

    // Fire-and-forget pipeline — status tracked in DB
    runEvaluationPipelineAsync(
      evaluation._id,
      evaluation.questionPaperPath,
      evaluation.rubricsPath,
      evaluation.answerSheetPath
    ).catch(err => console.error('Pipeline error (caught at route):', err.message));

    return res.status(201).json({
      success: true,
      data: {
        evaluationId: evaluation._id,
        studentId: student?._id || null,
        message: 'Evaluation submitted — processing started',
        status: 'pending',
        studentLinked: !!student,
        studentInfo: student ? {
          name: student.name,
          email: student.email,
          rollNumber: student.rollNumber
        } : null
      },
    });
  } catch (error) {
    console.error('Evaluation submit error:', error);
    return res.status(500).json({ success: false, message: error.message, code: 'INTERNAL_ERROR' });
  }
});

// GET /api/evaluate/status/:id — poll for evaluation status
router.get('/status/:id', async (req, res) => {
  try {
    const evaluation = await Evaluation.findById(req.params.id).lean();
    if (!evaluation) {
      return res.status(404).json({ success: false, message: 'Evaluation not found', code: 'NOT_FOUND' });
    }

    let result = null;
    if (evaluation.status === 'completed') {
      result = await Result.findOne({ evaluationId: evaluation._id }).lean();
    }

    return res.json({
      success: true,
      data: {
        evaluationId: evaluation._id,
        status: evaluation.status,
        subject: evaluation.subject,
        metadata: evaluation.metadata,
        createdAt: evaluation.createdAt,
        updatedAt: evaluation.updatedAt,
        result: result ? {
          resultId: result._id,
          obtainedMarks: result.obtainedMarks,
          totalMarks: result.totalMarks,
          percentage: result.percentage,
          confidence: result.confidence,
        } : null,
      },
    });
  } catch (error) {
    console.error('Status check error:', error);
    return res.status(500).json({ success: false, message: error.message, code: 'INTERNAL_ERROR' });
  }
});

export default router;
