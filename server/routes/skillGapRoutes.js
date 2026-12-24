import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
    analyzeSkillGap,
    listSkillGapReports,
    getSkillGapReportById,
    deleteSkillGapReport,
} from '../controllers/skillGapController.js';

const router = express.Router();
router.use(protect);
router.get('/', listSkillGapReports);
router.post('/analyze', analyzeSkillGap);
router.get('/:id', getSkillGapReportById);
router.delete('/:id', deleteSkillGapReport);

export default router;
