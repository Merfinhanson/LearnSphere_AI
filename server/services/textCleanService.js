// Text Cleaner Service - Normalize and clean OCR-extracted text

export const cleanText = (rawText) => {
  if (!rawText) return '';

  let cleaned = rawText
    // Normalize line endings
    .replace(/\r\n/g, '\n')
    // Remove null bytes and control chars (keep newlines/tabs)
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    // Collapse multiple spaces (but preserve newlines for question splitting)
    .replace(/[ \t]+/g, ' ')
    // Trim leading/trailing whitespace per line
    .split('\n').map(l => l.trim()).join('\n')
    // Trim overall
    .trim();

  return cleaned;
};

export const normalizeWhitespace = (text) => {
  return text.replace(/\s+/g, ' ').trim();
};

export const removeOCRArtifacts = (text) => {
  // Remove common OCR errors like |, ~, ^, etc.
  return text.replace(/[|~^`]/g, '');
};

export default {
  cleanText,
  normalizeWhitespace,
  removeOCRArtifacts,
};
