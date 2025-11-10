import express from 'express';
import {
  startChat,
  queryChat,
  getChatSessions,
  getChatSession,
} from '../controllers/chatController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes here are protected
router.use(protect);

router.post('/start', startChat);
router.post('/query', queryChat);
router.get('/sessions', getChatSessions);
router.get('/:sessionId', getChatSession);

export default router;