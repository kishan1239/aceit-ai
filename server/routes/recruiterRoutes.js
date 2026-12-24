import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
    listOpenJobs,
    listMyPostedJobs,
    createRecruiterJob,
    updateRecruiterJobStatus,
    deleteRecruiterJob,
    applyToRecruiterJob,
    updateApplicantStatus,
} from '../controllers/recruiterController.js';

const router = express.Router();
router.use(protect);
router.get('/jobs', listOpenJobs);
router.get('/mine', listMyPostedJobs);
router.post('/jobs', createRecruiterJob);
router.patch('/jobs/:id/status', updateRecruiterJobStatus);
router.delete('/jobs/:id', deleteRecruiterJob);
router.post('/jobs/:id/apply', applyToRecruiterJob);
router.patch('/jobs/:id/applicants/:appId', updateApplicantStatus);

export default router;
