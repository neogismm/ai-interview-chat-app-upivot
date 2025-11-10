// A simple chunking strategy.
// For a production app, we'd use a more sophisticated library like 'langchain/text_splitter'.
// But for this project, splitting by paragraphs and then joining them is a solid, simple approach.

const CHUNK_TARGET_SIZE = 500; // words

/**
 * Splits text into ~500-word chunks, respecting paragraphs.
 * @param {string} text - The full text from the PDF.
 * @returns {string[]} - An array of text chunks.
 */
export const chunkText = (text) => {
  const chunks = [];
  // Split by double newline (paragraphs), then filter out empty strings
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  let currentChunk = '';
  for (const paragraph of paragraphs) {
    const wordCount = paragraph.split(/\s+/).length;
    const chunkWordCount = currentChunk.split(/\s+/).length;

    // If the current paragraph itself is too large, split it.
    if (wordCount > CHUNK_TARGET_SIZE) {
      // If we have a chunk, push it first.
      if (currentChunk.length > 0) {
        chunks.push(currentChunk);
        currentChunk = '';
      }
      
      // Simple hard split (not ideal, but handles edge cases)
      const sentences = paragraph.split('. ');
      let subChunk = '';
      for (const sentence of sentences) {
        const sentenceWords = sentence.split(/\s+/).length;
        const subChunkWords = subChunk.split(/\s+/).length;

        if (subChunkWords + sentenceWords > CHUNK_TARGET_SIZE) {
          chunks.push(subChunk.trim());
          subChunk = sentence + '. ';
        } else {
          subChunk += sentence + '. ';
        }
      }
      if (subChunk.length > 0) {
        chunks.push(subChunk.trim());
      }
    }
    // If adding this paragraph would make the chunk too big, push the current chunk.
    else if (chunkWordCount + wordCount > CHUNK_TARGET_SIZE) {
      if (currentChunk.length > 0) {
        chunks.push(currentChunk);
      }
      currentChunk = paragraph;
    } 
    // Otherwise, add the paragraph to the current chunk.
    else {
      currentChunk += (currentChunk.length > 0 ? '\n\n' : '') + paragraph;
    }
  }

  // Push any remaining chunk
  if (currentChunk.length > 0) {
    chunks.push(currentChunk);
  }

  return chunks;
};