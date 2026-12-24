import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
    startMockInterview,
    submitMockInterview,
    listMockInterviews,
    getMockInterviewById,
    deleteMockInterview,
} from '../controllers/mockInterviewController.js';

const router = express.Router();
router.use(protect);
router.get('/', listMockInterviews);
router.post('/start', startMockInterview);
router.get('/:id', getMockInterviewById);
router.post('/:id/submit', submitMockInterview);
router.delete('/:id', deleteMockInterview);

export default router;
