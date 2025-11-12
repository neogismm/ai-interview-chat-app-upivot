import mongoose from "mongoose";

// Explicit schema for citations to avoid ambiguous casting
const citationSchema = new mongoose.Schema(
  {
    chunkId: { type: String, required: true },
    text: { type: String, required: true },
    type: { type: String, enum: ["resume", "jd"], required: true },
    similarity: { type: Number, required: true },
  },
  { _id: false }
);

const messageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ["user", "assistant", "system"],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    score: {
      type: Number,
      min: 1,
      max: 10,
    },
    citations: {
      type: [citationSchema],
      default: undefined, // keep field absent if no citations
      validate: {
        validator: function (arr) {
          // If provided, ensure array of objects not strings
          return (
            arr === undefined ||
            (Array.isArray(arr) &&
              arr.every(
                (c) => typeof c === "object" && c !== null && !Array.isArray(c)
              ))
          );
        },
        message: "Citations must be an array of objects.",
      },
    },
    questionIndex : Number,
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const chatSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  sessionId: {
    type: String,
    required: true,
    unique: true,
  },
  messages: [messageSchema],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  questions: { type: [String], required: true },
});

const Chat = mongoose.model("Chat", chatSchema);
export default Chat;
