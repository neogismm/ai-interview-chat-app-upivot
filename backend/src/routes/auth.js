import express from 'express';
import { signupUser, loginUser, getMe } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.post('/signup', signupUser);
router.post('/login', loginUser);

// Private route
// We add our 'protect' middleware here.
// This route can only be accessed with a valid JWT.
router.get('/me', protect, getMe);

export default router;