import express from 'express';
import { getUserProfile, getUsers } from '../controllers/user.controller.js';
import { protect, authorizeAdmin } from '../middleware/auth.middleware.js';

const router = express.Router();

// User profile (Protected)
router.get('/profile', protect, getUserProfile);

// Admin get users (Protected & Admin Only)
router.get('/', protect, authorizeAdmin, getUsers);

export default router;
