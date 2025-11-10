import mongoose from "mongoose";

const chunkSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true,
  },
  embedding: {
    type: [Number],
    required: true,
  },
});

const documentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  type: {
    type: String,
    enum: ["resume", "jd"],
    required: true,
  },
  fileName: {
    type: String,
    required: true,
  },
  fileUrl: {
    type: String, // Cloudinary URL
    required: true,
  },
  cloudinaryPublicId: {
    type: String,
    required: true,
  },
  chunks: [chunkSchema],
  uploadedAt: {
    type: Date,
    default: Date.now,
  },
});

// Compound index to ensure a user can only have one doc of each type
documentSchema.index({ userId: 1, type: 1 }, { unique: true });

const Document = mongoose.model("Document", documentSchema);
export default Document;
