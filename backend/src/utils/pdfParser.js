import pdf from 'pdf-parse';

/**
 * Extracts text from a PDF buffer.
 * @param {Buffer} buffer - The PDF file buffer (from Multer).
 * @returns {Promise<string>} - The extracted plain text.
 */
export const extractTextFromPDF = async (buffer) => {
  try {
    const data = await pdf(buffer);
    return data.text;
  } catch (error) {
    console.error('Error parsing PDF:', error);
    throw new Error('Failed to extract text from PDF');
  }
};