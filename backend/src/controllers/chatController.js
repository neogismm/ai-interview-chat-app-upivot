import asyncHandler from "express-async-handler";
import { v4 as uuidv4 } from "uuid";
import Document from "../models/Document.js";
import Chat from "../models/Chat.js";
import { generateEmbedding } from "../utils/embeddings.js";
import { findSimilarChunks } from "../utils/similarity.js";
import openai from "../config/openai.js";

const RAG_MODEL = "gpt-4o-mini";

// @desc    Start a new chat session
// @route   POST /api/chat/start
// @access  Private
export const startChat = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  // 1. Check if user has both documents
  const jdDoc = await Document.findOne({ userId, type: "jd" });
  const resumeDoc = await Document.findOne({ userId, type: "resume" });

  if (!jdDoc || !resumeDoc) {
    res.status(400);
    throw new Error(
      "Both resume and job description are required to start an interview."
    );
  }

  // 2. Create a system prompt to generate questions
  const jdText = jdDoc.chunks.map((c) => c.text).join("\n\n");
  const systemPrompt = `
    You are an expert technical recruiter. Based on the following job description,
    generate exactly 3 concise interview questions.
    
    The questions should be:
    - 1 behavioral question
    - 1 technical question related to the job's requirements
    - 1 situational question ("What would you do if...")
    
    Return ONLY the 3 questions, each on a new line. Do not add any other text.
    
    Job Description:
    ---
    ${jdText.substring(0, 4000)}
    ---
  `;

  // 3. Call OpenAI to get questions
  let questions = [];
  try {
    const response = await openai.chat.completions.create({
      model: RAG_MODEL,
      messages: [{ role: "system", content: systemPrompt }],
      temperature: 0.5,
      max_completion_tokens: 300,
    });

    questions = response.choices[0].message.content
      .split("\n")
      .filter((q) => q.trim().length > 0)
      .map((q) => q.replace(/^\d+\.\s*/, "").trim()); // Clean up numbering

    if (questions.length === 0) throw new Error("No questions generated");
  } catch (error) {
    console.error("Error generating questions:", error);
    // Fallback questions
    questions = [
      "Can you tell me about a challenging project you've worked on?",
      "What is your experience with the key technologies mentioned in the job description?",
      "How would you handle a conflict with a coworker?",
    ];
  }

  // 4. Create new chat session
  const sessionId = uuidv4();
  const systemMessage = {
    role: "system",
    content: "Interview started. Here are your questions.",
  };

  const chat = await Chat.create({
    userId,
    sessionId,
    questions,
    messages: [systemMessage],
  });

  res.status(201).json({
    sessionId: chat.sessionId,
    questions: chat.questions,
    message: "Interview started successfully.",
  });
});

// @desc    Post a query (answer) to the chat
// @route   POST /api/chat/query
// @access  Private
export const queryChat = asyncHandler(async (req, res) => {
  const { message, sessionId, questionIndex } = req.body;
  const userId = req.user._id;

  // very cautious error handling
  if (
    !message ||
    !sessionId ||
    questionIndex === undefined ||
    questionIndex === null
  ) {
    res.status(400);
    const missingFields = [];
    if (!message) missingFields.push("message");
    if (!sessionId) missingFields.push("sessionId");
    if (questionIndex === undefined || questionIndex === null)
      missingFields.push("questionIndex");
    throw new Error(
      `Missing required fields: ${missingFields.join(", ")}. ` +
        `Received: message=${message ? "provided" : "missing"}, ` +
        `sessionId=${sessionId ? "provided" : "missing"}, ` +
        `questionIndex=${
          questionIndex !== undefined ? questionIndex : "missing"
        }`
    );
  }

  const chat = await Chat.findOne({ sessionId, userId });
  if (!chat) {
    res.status(404);
    throw new Error("Chat session not found");
  }

  // 1. Get the *trusted* question from the database
  const question = chat.questions[questionIndex];
  if (!question) {
    res.status(400);
    throw new Error("Invalid questionIndex.");
  }

  // 2. (Optional but recommended) Check if already answered
  const alreadyAnswered = chat.messages.some(
    (msg) => msg.role === "assistant" && msg.questionIndex === questionIndex
  );
  if (alreadyAnswered) {
    res.status(400);
    throw new Error("This question has already been answered.");
  }

  // 3. Embed user's response
  const queryEmbedding = await generateEmbedding(message);

  // 4. Retrieve user's documents
  const resume = await Document.findOne({ userId, type: "resume" });
  const jd = await Document.findOne({ userId, type: "jd" });

  if (!resume || !jd) {
    res.status(400);
    throw new Error("Resume and JD not found.");
  }

  // 5. Find similar chunks using similarity search
  const resumeChunks = findSimilarChunks(queryEmbedding, resume.chunks, 2);
  const jdChunks = findSimilarChunks(queryEmbedding, jd.chunks, 1);

  // 6. Build RAG context for evaluation
  const ragPrompt = `
    You are an expert interview evaluator. Your task is to evaluate a candidate's
    response to an interview question based on their resume and the job description.

    ---
    Job Description (Relevant Section):
    ${jdChunks.map((c) => c.chunk).join("\n\n")}
    ---
    Interview Question:
    ${question}
    ---
    Candidate's Response:
    ${message}
    ---
    Candidate's Resume (Relevant Sections):
    ${resumeChunks
      .map(
        (c, i) =>
          `Section ${i + 1} (Relevance: ${(c.similarity * 100).toFixed(0)}%): ${
            c.chunk
          }`
      )
      .join("\n\n")}
    ---

    Based *only* on the context provided, please evaluate the candidate's response.
    Provide your evaluation in the following strict format:

    SCORE: [Your score from 1 (poor) to 10 (excellent)]
    FEEDBACK: [Your constructive feedback in 100 words or less. Be specific about
    what was good and what could be improved, referencing the resume/JD if possible.]
  `;

  // 7. Call OpenAI for evaluation
  let evaluationText = "";
  try {
    const response = await openai.chat.completions.create({
      model: RAG_MODEL,
      messages: [{ role: "system", content: ragPrompt }],
      temperature: 0.3, // Low temperature for consistent evaluation
      max_completion_tokens: 400,
    });
    evaluationText = response.choices[0].message.content;
  } catch (error) {
    console.error("OpenAI evaluation failed:", error);
    res.status(500);
    throw new Error("Failed to get evaluation from AI");
  }

  // 8. Parse score and feedback from evaluation
  const scoreMatch = evaluationText.match(/SCORE:\s*(\d+)/i);
  const feedbackMatch = evaluationText.match(/FEEDBACK:\s*([\s\S]+)/i);

  const score = scoreMatch ? parseInt(scoreMatch[1]) : 5; // Default score
  const feedback = feedbackMatch
    ? feedbackMatch[1].trim()
    : "Could not parse feedback.";

  // 9. Build citations from relevant resume chunks
  const citations = resumeChunks.map((c) => ({
    chunkId: c.index.toString(),
    text: (c.chunk || "").substring(0, 200) + "...", // Preview
    type: "resume",
    similarity: c.similarity,
  }));

  // Defensive check: ensure citations is an array of plain objects
  if (
    !Array.isArray(citations) ||
    citations.some((ct) => typeof ct !== "object" || ct === null)
  ) {
    console.error("Invalid citations structure before persisting:", citations);
    res.status(500);
    throw new Error("Internal citations formatting error");
  }

  // 10. Save messages to chat session and return response
  const userMessage = {
    role: "user",
    content: message,
    questionIndex: questionIndex,
  };
  const assistantMessage = {
    role: "assistant",
    content: feedback,
    score: score,
    citations: citations,
    questionIndex: questionIndex,
  };

  // Validate message shape before push to catch any accidental stringification
  if (
    assistantMessage.citations &&
    !Array.isArray(assistantMessage.citations)
  ) {
    console.error(
      "assistantMessage.citations is not an array:",
      assistantMessage.citations
    );
    res.status(500);
    throw new Error("Assistant message citations malformed");
  }

  // Persist messages by loading the chat document and pushing subdocs,
  // which avoids casting issues with $push on document arrays.

  chat.messages.push(userMessage);
  chat.messages.push(assistantMessage);
  await chat.save();

  res.status(200).json({
    feedback: feedback,
    score: score,
    citations: citations,
  });
});

// @desc    Get all chat sessions for a user
// @route   GET /api/chat/sessions
// @access  Private
export const getChatSessions = asyncHandler(async (req, res) => {
  const sessions = await Chat.find({ userId: req.user._id })
    .select("sessionId createdAt questions") // <-- Get questions
    .sort({ createdAt: -1 });

  const sessionSummaries = sessions.map((s) => ({
    sessionId: s.sessionId,
    createdAt: s.createdAt,
    // ★★★ FIX: Use the first persisted question as the title
    title: s.questions[0]
      ? s.questions[0].substring(0, 50) + "..."
      : "Chat Session",
  }));

  res.status(200).json(sessionSummaries);
});

// @desc    Get a specific chat session by ID
// @route   GET /api/chat/:sessionId
// @access  Private
export const getChatSession = asyncHandler(async (req, res) => {
  const chat = await Chat.findOne({
    sessionId: req.params.sessionId,
    userId: req.user._id,
  });

  if (!chat) {
    res.status(440);
    throw new Error("Chat session not found");
  }

  res.status(200).json(chat);
});
