/**
 * ============================================================
 * AceIt.AI - Admin Routes
 * ============================================================
 * Maps HTTP endpoints to their corresponding admin controller
 * functions: login, dashboard stats, manage users, manage
 * resumes. Login is public; everything else requires a valid
 * admin token.
 * ============================================================
 */

import express from 'express';
import {
    loginAdmin,
    logoutAdmin,
    getAdminDashboardStats,
    getAllUsers,
    deleteUser,
    getAllResumes,
    getAdminModuleRecords,
    deleteAdminRecruiterJob,
} from '../controllers/adminController.js';
import { protectAdmin } from '../middleware/adminMiddleware.js';
import { deleteResume, getResumeById } from '../controllers/resumeController.js';
import { getAdminFeedback, updateFeedbackStatus } from '../controllers/feedbackController.js';
import { getAdminPremiumPayments, approveAdminPayment, rejectAdminPayment } from '../controllers/premiumController.js';
import {
    listAdminDrives,
    createAdminDrive,
    updateAdminDriveStatus,
    updateRegistrationResult,
    deleteAdminDrive,
} from '../controllers/placementController.js';

const router = express.Router();

// ------------------------------------------------------------
// Public Route
// ------------------------------------------------------------
router.post('/login', loginAdmin);

// ------------------------------------------------------------
// Protected Admin Routes
// ------------------------------------------------------------
router.post('/logout', protectAdmin, logoutAdmin);
router.get('/dashboard', protectAdmin, getAdminDashboardStats);
router.get('/activity', protectAdmin, getAdminModuleRecords);
router.delete('/recruiter-jobs/:id', protectAdmin, deleteAdminRecruiterJob);
router.get('/feedback', protectAdmin, getAdminFeedback);
router.get('/payments', protectAdmin, getAdminPremiumPayments);
router.post('/payments/:id/approve', protectAdmin, approveAdminPayment);
router.post('/payments/:id/reject', protectAdmin, rejectAdminPayment);
router.get('/placements', protectAdmin, listAdminDrives);
router.post('/placements', protectAdmin, createAdminDrive);
router.patch('/placements/:id/status', protectAdmin, updateAdminDriveStatus);
router.patch('/placements/:id/registrations/:regId', protectAdmin, updateRegistrationResult);
router.delete('/placements/:id', protectAdmin, deleteAdminDrive);
router.patch('/feedback/:id', protectAdmin, updateFeedbackStatus);

// Manage Users
router.get('/users', protectAdmin, getAllUsers);
router.delete('/users/:id', protectAdmin, deleteUser);

// Manage Resumes (reuses resumeController functions since the
// underlying logic - fetch by ID, delete - is identical; the
// isOwnerOrAdmin() check inside them handles the admin bypass)
router.get('/resumes', protectAdmin, getAllResumes);
router.get('/resumes/:id', protectAdmin, getResumeById);
router.delete('/resumes/:id', protectAdmin, deleteResume);
router.get('/me', protectAdmin, (req, res) => {
    res.json({ success: true, admin: { role: 'admin' } });
});

export default router;
