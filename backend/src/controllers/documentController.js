import asyncHandler from 'express-async-handler';
import Document from '../models/Document.js';
import { extractTextFromPDF } from '../utils/pdfParser.js';
import { chunkText } from '../utils/chunking.js';
import { generateBatchEmbeddings } from '../utils/embeddings.js';
import cloudinary from '../config/cloudinary.js';
import streamifier from 'streamifier';

/**
 * Helper function to upload buffer to Cloudinary as a stream
 */
const uploadToCloudinary = (buffer, userId, type) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: `interview_prep/${userId}`, // Organize files by user
        resource_type: 'raw', // We are uploading PDFs, not images
        public_id: `${type}-${Date.now()}`,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    streamifier.createReadStream(buffer).pipe(uploadStream);
  });
};

// @desc    Upload a document (Resume or JD)
// @route   POST /api/documents/upload
// @access  Private
export const uploadDocument = asyncHandler(async (req, res) => {
  const { type } = req.body;
  const userId = req.user._id;

  // 1. Validate
  if (!req.file) {
    res.status(400);
    throw new Error('No file uploaded');
  }
  if (!type || (type !== 'resume' && type !== 'jd')) {
    res.status(400);
    throw new Error('Invalid document type. Must be "resume" or "jd".');
  }

  // 2. Extract Text
  const text = await extractTextFromPDF(req.file.buffer);
  if (!text) {
    res.status(400);
    throw new Error('Could not extract text from PDF. File might be empty or corrupt.');
  }

  // 3. Chunk Text
  const chunks = chunkText(text);

  // 4. Generate Embeddings
  const embeddings = await generateBatchEmbeddings(chunks);
  const chunkData = chunks.map((chunk, index) => ({
    text: chunk,
    embedding: embeddings[index],
  }));

  try {
    // 5. Upload to Cloudinary
    const uploadResult = await uploadToCloudinary(req.file.buffer, userId, type);

    // 6. Delete Existing (if any)
    const oldDoc = await Document.findOne({ userId, type });
    if (oldDoc) {
      // Delete old file from Cloudinary
      if (oldDoc.cloudinaryPublicId) {
        await cloudinary.uploader.destroy(oldDoc.cloudinaryPublicId, {
          resource_type: 'raw',
        });
      }
      // Delete old doc from DB
      await oldDoc.deleteOne();
    }

    // 7. Save to MongoDB
    const document = await Document.create({
      userId,
      type,
      fileName: req.file.originalname,
      fileUrl: uploadResult.secure_url,
      cloudinaryPublicId: uploadResult.public_id,
      chunks: chunkData,
    });

    // Return minimal info
    res.status(201).json({
      _id: document._id,
      fileName: document.fileName,
      type: document.type,
      uploadedAt: document.uploadedAt,
    });
  } catch (error) {
    console.error('Upload process failed:', error);
    res.status(500);
    throw new Error('File upload process failed.');
  }
});

// @desc    List all of user's documents
// @route   GET /api/documents/list
// @access  Private
export const listDocuments = asyncHandler(async (req, res) => {
  // Find docs, but exclude the large 'chunks' field
  const documents = await Document.find({ userId: req.user._id }).select(
    '-chunks -cloudinaryPublicId'
  );
  res.status(200).json(documents);
});

// @desc    Check if user has uploaded both docs
// @route   GET /api/documents/check
// @access  Private
export const checkDocuments = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const resume = await Document.findOne({ userId, type: 'resume' }).select('_id');
  const jd = await Document.findOne({ userId, type: 'jd' }).select('_id');

  const hasResume = !!resume;
  const hasJD = !!jd;

  res.status(200).json({
    hasResume,
    hasJD,
    canStartChat: hasResume && hasJD,
  });
});

// @desc    Delete a document
// @route   DELETE /api/documents/:id
// @access  Private
export const deleteDocument = asyncHandler(async (req, res) => {
  const document = await Document.findOne({
    _id: req.params.id,
    userId: req.user._id, // Ensures user can only delete their own doc
  });

  if (!document) {
    res.status(404);
    throw new Error('Document not found');
  }

  // 1. Delete from Cloudinary
  if (document.cloudinaryPublicId) {
    await cloudinary.uploader.destroy(document.cloudinaryPublicId, {
      resource_type: 'raw',
    });
  }

  // 2. Delete from MongoDB
  await document.deleteOne();

  res.status(200).json({ message: 'Document removed successfully' });
});