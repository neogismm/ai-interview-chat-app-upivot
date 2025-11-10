/**
 * Calculates the dot product of two vectors.
 * @param {number[]} vecA
 * @param {number[]} vecB
 * @returns {number}
 */
const dotProduct = (vecA, vecB) => {
  let product = 0;
  for (let i = 0; i < vecA.length; i++) {
    product += vecA[i] * vecB[i];
  }
  return product;
};

/**
 * Calculates the magnitude (length) of a vector.
 * @param {number[]} vec
 * @returns {number}
 */
const magnitude = (vec) => {
  let sum = 0;
  for (let i = 0; i < vec.length; i++) {
    sum += vec[i] * vec[i];
  }
  return Math.sqrt(sum);
};

/**
 * Calculates the cosine similarity between two vectors.
 * @param {number[]} vecA - Embedding vector.
 * @param {number[]} vecB - Embedding vector.
 * @returns {number} - Similarity score between 0 and 1.
 */
export const cosineSimilarity = (vecA, vecB) => {
  if (!vecA || !vecB || vecA.length !== vecB.length) {
    console.error('Invalid vectors for cosine similarity');
    return 0;
  }
  
  const product = dotProduct(vecA, vecB);
  const magA = magnitude(vecA);
  const magB = magnitude(vecB);

  if (magA === 0 || magB === 0) {
    return 0; // Avoid division by zero
  }
  
  return product / (magA * magB);
};

/**
 * Finds the topK most similar chunks to a query embedding.
 * @param {number[]} queryEmbedding - The embedding of the user's answer.
 * @param {object[]} chunks - The array of {text, embedding} objects.
 * @param {number} topK - The number of chunks to return.
 * @returns {object[]} - An array of {chunk, similarity} objects.
 */
export const findSimilarChunks = (queryEmbedding, chunks, topK = 2) => {
  const similarities = chunks.map((chunk, index) => ({
    chunk: chunk.text,
    similarity: cosineSimilarity(queryEmbedding, chunk.embedding),
    index: index, // To help with citations
  }));

  // Sort by similarity in descending order
  similarities.sort((a, b) => b.similarity - a.similarity);

  // Return the top K
  return similarities.slice(0, topK);
};