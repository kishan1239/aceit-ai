import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { listDrafts, getDraft, createDraft, updateDraft, deleteDraft, suggestResumeContent } from '../controllers/resumeBuilderController.js';

const router = express.Router();
router.use(protect);
router.get('/', listDrafts);
router.post('/', createDraft);
router.post('/suggestions', suggestResumeContent);
router.get('/:id', getDraft);
router.patch('/:id', updateDraft);
router.delete('/:id', deleteDraft);
export default router;
