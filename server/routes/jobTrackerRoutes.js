import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
    listJobApplications,
    createJobApplication,
    updateJobApplication,
    deleteJobApplication,
} from '../controllers/jobTrackerController.js';

const router = express.Router();
router.use(protect);
router.get('/', listJobApplications);
router.post('/', createJobApplication);
router.patch('/:id', updateJobApplication);
router.delete('/:id', deleteJobApplication);

export default router;
