import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { extractTextFromFile } from '../services/ocrService.js';
import { analyzeQuestionPaper, analyzeMarkingScheme } from '../services/questionPaperAnalyzer.js';
import { cleanText } from '../services/textCleanService.js';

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
    cb(null, `analysis-${uniqueSuffix}-${file.originalname}`);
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

// POST /api/analysis/question-paper - Analyze question paper structure
router.post('/question-paper', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'File is required',
        code: 'MISSING_FILE',
      });
    }

    console.log(`📄 Analyzing question paper: ${req.file.originalname}`);

    // Extract text from file
    const rawText = await extractTextFromFile(req.file.path);
    const cleanedText = cleanText(rawText);

    // Analyze question paper structure
    const analysis = analyzeQuestionPaper(cleanedText);

    // Clean up uploaded file
    try {
      const fs = await import('fs');
      fs.unlinkSync(req.file.path);
    } catch (e) {
      console.warn('Failed to cleanup temp file:', e.message);
    }

    return res.json({
      success: true,
      data: {
        analysis,
        extractedText: cleanedText.substring(0, 1000) + (cleanedText.length > 1000 ? '...' : ''),
        metadata: {
          fileName: req.file.originalname,
          fileSize: req.file.size,
          textLength: cleanedText.length,
          analysisTime: new Date().toISOString()
        }
      }
    });

  } catch (error) {
    console.error('Question paper analysis error:', error);
    return res.status(500).json({
      success: false,
      message: error.message,
      code: 'ANALYSIS_ERROR'
    });
  }
});

// POST /api/analysis/marking-scheme - Analyze marking scheme
router.post('/marking-scheme', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'File is required',
        code: 'MISSING_FILE',
      });
    }

    console.log(`📝 Analyzing marking scheme: ${req.file.originalname}`);

    // Extract text from file
    const rawText = await extractTextFromFile(req.file.path);
    const cleanedText = cleanText(rawText);

    // Analyze marking scheme
    const analysis = analyzeMarkingScheme(cleanedText);

    // Clean up uploaded file
    try {
      const fs = await import('fs');
      fs.unlinkSync(req.file.path);
    } catch (e) {
      console.warn('Failed to cleanup temp file:', e.message);
    }

    return res.json({
      success: true,
      data: {
        analysis,
        extractedText: cleanedText.substring(0, 1000) + (cleanedText.length > 1000 ? '...' : ''),
        metadata: {
          fileName: req.file.originalname,
          fileSize: req.file.size,
          textLength: cleanedText.length,
          analysisTime: new Date().toISOString()
        }
      }
    });

  } catch (error) {
    console.error('Marking scheme analysis error:', error);
    return res.status(500).json({
      success: false,
      message: error.message,
      code: 'ANALYSIS_ERROR'
    });
  }
});

// POST /api/analysis/document - General document analysis
router.post('/document', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'File is required',
        code: 'MISSING_FILE',
      });
    }

    const { analysisType = 'general' } = req.body;
    console.log(`📄 Analyzing document: ${req.file.originalname} (${analysisType})`);

    // Extract text from file
    const rawText = await extractTextFromFile(req.file.path);
    const cleanedText = cleanText(rawText);

    let analysis = {};
    
    if (analysisType === 'question-paper' || analysisType === 'both') {
      analysis.questionPaper = analyzeQuestionPaper(cleanedText);
    }
    
    if (analysisType === 'marking-scheme' || analysisType === 'both') {
      analysis.markingScheme = analyzeMarkingScheme(cleanedText);
    }

    // General text analysis
    const lines = cleanedText.split('\n').filter(l => l.trim().length > 0);
    const words = cleanedText.split(/\s+/).filter(w => w.length > 0);
    const sentences = cleanedText.split(/[.!?]+/).filter(s => s.trim().length > 0);

    analysis.textStats = {
      characterCount: cleanedText.length,
      wordCount: words.length,
      lineCount: lines.length,
      sentenceCount: sentences.length,
      averageWordsPerSentence: Math.round(words.length / Math.max(sentences.length, 1)),
      language: detectLanguage(cleanedText)
    };

    // Clean up uploaded file
    try {
      const fs = await import('fs');
      fs.unlinkSync(req.file.path);
    } catch (e) {
      console.warn('Failed to cleanup temp file:', e.message);
    }

    return res.json({
      success: true,
      data: {
        analysis,
        extractedText: cleanedText.substring(0, 2000) + (cleanedText.length > 2000 ? '...' : ''),
        fullText: cleanedText, // Include full text for debugging
        metadata: {
          fileName: req.file.originalname,
          fileSize: req.file.size,
          analysisType,
          analysisTime: new Date().toISOString()
        }
      }
    });

  } catch (error) {
    console.error('Document analysis error:', error);
    return res.status(500).json({
      success: false,
      message: error.message,
      code: 'ANALYSIS_ERROR'
    });
  }
});

// Simple language detection
const detectLanguage = (text) => {
  if (!text) return 'unknown';
  if (/[\u0B80-\u0BFF]/.test(text)) return 'tamil';
  if (/[\u0900-\u097F]/.test(text)) return 'hindi';
  if (/[\u0600-\u06FF]/.test(text)) return 'arabic';
  if (/[\u4E00-\u9FFF]/.test(text)) return 'chinese';
  return 'english';
};

export default router;