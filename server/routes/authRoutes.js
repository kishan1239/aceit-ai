/**
 * ============================================================
 * AceIt.AI - Authentication Routes
 * ============================================================
 * Maps HTTP endpoints to their corresponding controller
 * functions for user registration, login, logout, and fetching
 * the current logged-in user's data.
 * ============================================================
 */

import express from 'express';
import {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// ------------------------------------------------------------
// Public Routes
// ------------------------------------------------------------
router.post('/register', registerUser);
router.post('/login', loginUser);

// ------------------------------------------------------------
// Protected Routes (require valid JWT cookie)
// ------------------------------------------------------------
router.post('/logout', protect, logoutUser);
router.get('/me', protect, getCurrentUser);

export default router;