/**
 * ============================================================
 * AceIt.AI - Resume Routes
 * ============================================================
 * Maps HTTP endpoints to their corresponding resume controller
 * functions: upload, history, single result, delete, and
 * dashboard stats. All routes require a logged-in user.
 * ============================================================
 */

import express from 'express';
import {
    uploadResume,
    getResumeHistory,
    getResumeById,
    deleteResume,
    getDashboardStats,
} from '../controllers/resumeController.js';
import { protect } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

// ------------------------------------------------------------
// All routes below require a logged-in user
// ------------------------------------------------------------
router.use(protect);

// ------------------------------------------------------------
// Resume Routes
// ------------------------------------------------------------

// Upload a new resume + trigger AI analysis
// 'resume_file' must match the FormData field name used on the frontend
router.post('/upload', upload.single('resume_file'), uploadResume);

// Get dashboard stats (must come before '/:id' to avoid route collision)
router.get('/stats', getDashboardStats);

// Get all resumes for the logged-in user
router.get('/history', getResumeHistory);

// Get a single resume's full result
router.get('/:id', getResumeById);

// Delete a resume
router.delete('/:id', deleteResume);

export default router;