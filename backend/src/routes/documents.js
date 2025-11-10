import express from "express";
import {
  uploadDocument,
  listDocuments,
  checkDocuments,
  deleteDocument,
} from "../controllers/documentController.js";
import { protect } from "../middleware/auth.js";
import upload from "../middleware/upload.js"; // Our Multer config

const router = express.Router();

// All routes here are protected
router.use(protect);

// POST /api/documents/upload
// We chain the 'protect' (via router.use), 'upload' (Multer), and 'uploadDocument' controller
router.post("/upload", upload.single("file"), uploadDocument);

// GET /api/documents/list
router.get("/list", listDocuments);

// GET /api/documents/check
router.get("/check", checkDocuments);

// DELETE /api/documents/:id
router.delete("/:id", deleteDocument);

export default router;
