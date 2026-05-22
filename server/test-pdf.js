// Test PDF extraction

import { extractTextFromFile } from './services/ocrService.js';

const testPDF = async () => {
  try {
    console.log('🧪 Testing PDF extraction...');
    
    const questionPaperPath = 'uploads\\1775582669422-22074162-qp.pdf';
    console.log(`📄 Extracting from: ${questionPaperPath}`);
    
    const text = await extractTextFromFile(questionPaperPath);
    console.log(`✅ Extracted ${text.length} characters`);
    console.log('\n📝 Extracted text:');
    console.log(`"${text}"`);
    console.log('\n📝 Character codes:');
    for (let i = 0; i < text.length; i++) {
      console.log(`  ${i}: "${text[i]}" (code: ${text.charCodeAt(i)})`);
    }
    
  } catch (error) {
    console.error('❌ PDF extraction failed:', error.message);
  }
};

testPDF();