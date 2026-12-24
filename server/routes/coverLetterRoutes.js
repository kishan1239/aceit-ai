import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
    generateCoverLetter,
    listCoverLetters,
    getCoverLetterById,
    updateCoverLetter,
    deleteCoverLetter,
} from '../controllers/coverLetterController.js';

const router = express.Router();
router.use(protect);
router.get('/', listCoverLetters);
router.post('/generate', generateCoverLetter);
router.get('/:id', getCoverLetterById);
router.patch('/:id', updateCoverLetter);
router.delete('/:id', deleteCoverLetter);

export default router;
