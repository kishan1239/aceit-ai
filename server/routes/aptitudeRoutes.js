import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
    startAptitudeTest,
    submitAptitudeTest,
    listAptitudeAttempts,
    getAptitudeAttemptById,
} from '../controllers/aptitudeController.js';

const router = express.Router();
router.use(protect);
router.post('/start', startAptitudeTest);
router.post('/submit', submitAptitudeTest);
router.get('/history', listAptitudeAttempts);
router.get('/history/:id', getAptitudeAttemptById);

export default router;
