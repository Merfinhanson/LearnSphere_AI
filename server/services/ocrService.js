// OCR Service - Extract text from PDF/image files

import Tesseract from 'tesseract.js';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

export const extractOCRFromImage = async (imagePath) => {
  try {
    if (!fs.existsSync(imagePath)) throw new Error(`File not found: ${imagePath}`);
    const { data: { text } } = await Tesseract.recognize(imagePath, 'eng', {
      logger: (m) => {
        if (m.status === 'recognizing text') {
          process.stdout.write(`\rOCR Progress: ${Math.round(m.progress * 100)}%`);
        }
      }
    });
    console.log('\n✅ OCR completed');
    return text;
  } catch (error) {
    throw new Error(`Failed to extract text from image: ${error.message}`);
  }
};

export const extractTextFromPDF = async (pdfPath) => {
  try {
    if (!fs.existsSync(pdfPath)) throw new Error(`File not found: ${pdfPath}`);
    const dataBuffer = fs.readFileSync(pdfPath);
    
    // Try different ways to call pdfParse
    let data;
    if (typeof pdfParse === 'function') {
      data = await pdfParse(dataBuffer);
    } else if (pdfParse.default && typeof pdfParse.default === 'function') {
      data = await pdfParse.default(dataBuffer);
    } else {
      throw new Error('pdfParse function not found');
    }
    
    console.log(`✅ PDF text extracted: ${data.text.length} characters`);
    return data.text;
  } catch (error) {
    throw new Error(`Failed to extract text from PDF: ${error.message}`);
  }
};

export const extractTextFromFile = async (filePath) => {
  const ext = path.extname(filePath).toLowerCase();
  console.log(`🔍 Processing file: ${path.basename(filePath)} (${ext})`);

  if (ext === '.pdf') {
    try {
      console.log('📄 Attempting PDF text extraction...');
      
      // Try text extraction from PDF
      const pdfText = await extractTextFromPDF(filePath);
      
      // Enhanced text quality assessment
      const meaningfulText = pdfText.trim().replace(/\s+/g, ' ');
      const wordCount = meaningfulText.split(' ').filter(word => word.length > 2).length;
      const hasStructure = /(?:section|question|marks?|part|chapter)/i.test(meaningfulText);
      
      console.log(`📊 PDF Analysis: ${meaningfulText.length} chars, ${wordCount} words, structure: ${hasStructure}`);
      
      if (meaningfulText.length > 50 && wordCount > 10) {
        console.log(`✅ PDF text extraction successful - good quality text detected`);
        return pdfText;
      } else {
        console.log(`⚠️ PDF contains minimal extractable text (${meaningfulText.length} chars, ${wordCount} words) — attempting OCR fallback`);
        try {
          const ocrText = await extractOCRFromImage(filePath);
          const ocrMeaningful = ocrText.trim().replace(/\s+/g, ' ');
          const ocrWords = ocrMeaningful.split(' ').filter(w => w.length > 2).length;
          console.log(`🔎 OCR fallback produced ${ocrMeaningful.length} chars and ${ocrWords} words`);
          if (ocrMeaningful.length > 50 && ocrWords > 10) {
            console.log(`✅ Using OCR fallback text`);
            return ocrText;
          }
        } catch (ocrErr) {
          console.warn('⚠️ OCR fallback failed:', ocrErr.message);
        }

        console.log(`📄 This appears to be a scanned/image-based PDF or handwritten content and OCR did not produce usable text`);

        // For handwritten or scanned PDFs, provide a more detailed analysis prompt as a last resort
        const analysisPrompt = `DOCUMENT PROCESSING ERROR\n\nThe PDF could not be automatically parsed into structured text. Manual review needed.`;
        return analysisPrompt;
      }
    } catch (error) {
      console.error(`❌ PDF text extraction failed: ${error.message}`);
      // Attempt OCR if pdf-parse throws an error
      try {
        console.log('🔁 PDF extraction error — attempting OCR fallback on the PDF');
        const ocrText = await extractOCRFromImage(filePath);
        const ocrMeaningful = ocrText.trim().replace(/\s+/g, ' ');
        const ocrWords = ocrMeaningful.split(' ').filter(w => w.length > 2).length;
        console.log(`🔎 OCR fallback produced ${ocrMeaningful.length} chars and ${ocrWords} words`);
        if (ocrMeaningful.length > 50 && ocrWords > 10) {
          console.log(`✅ Using OCR fallback text after PDF parse error`);
          return ocrText;
        }
      } catch (ocrErr) {
        console.warn('⚠️ OCR fallback after PDF parse error failed:', ocrErr.message);
      }

      // Provide a short structured error response as last resort
      return `DOCUMENT PROCESSING ERROR\n\nThe PDF could not be processed automatically. Error details: ${error.message}`;
    }
  } else if (['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.tiff'].includes(ext)) {
    console.log('🖼️ Processing image file with OCR...');
    return await extractOCRFromImage(filePath);
  } else if (ext === '.txt') {
    const text = fs.readFileSync(filePath, 'utf8');
    console.log(`✅ Text file read: ${text.length} characters`);
    return text;
  } else {
    throw new Error(`Unsupported file type: ${ext}. Supported formats: PDF, JPG, PNG, GIF, BMP, TIFF, TXT`);
  }
};

export default { extractOCRFromImage, extractTextFromPDF, extractTextFromFile };
