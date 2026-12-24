import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
    startVoiceInterview,
    submitVoiceInterview,
    listVoiceInterviews,
    getVoiceInterviewById,
    deleteVoiceInterview,
} from '../controllers/voiceInterviewController.js';

const router = express.Router();
router.use(protect);
router.get('/', listVoiceInterviews);
router.post('/start', startVoiceInterview);
router.get('/:id', getVoiceInterviewById);
router.post('/:id/submit', submitVoiceInterview);
router.delete('/:id', deleteVoiceInterview);

export default router;
