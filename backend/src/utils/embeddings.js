import openai from '../config/openai.js';

const EMBEDDING_MODEL = 'text-embedding-3-small';

/**
 * Generates a single embedding for a query.
 * @param {string} text - The text to embed.
 * @returns {Promise<number[]>} - The embedding vector.
 */
export const generateEmbedding = async (text) => {
  try {
    const response = await openai.embeddings.create({
      model: EMBEDDING_MODEL,
      input: text,
    });
    return response.data[0].embedding;
  } catch (error) {
    console.error('Error generating single embedding:', error);
    throw new Error('OpenAI API request failed');
  }
};

/**
 * Generates embeddings for a batch of text chunks.
 * @param {string[]} texts - An array of text chunks.
 * @returns {Promise<number[][]>} - An array of embedding vectors.
 */
export const generateBatchEmbeddings = async (texts) => {
  try {
    const response = await openai.embeddings.create({
      model: EMBEDDING_MODEL,
      input: texts,
    });
    return response.data.map((item) => item.embedding);
  } catch (error) {
    console.error('Error generating batch embeddings:', error);
    throw new Error('OpenAI API request failed');
  }
};