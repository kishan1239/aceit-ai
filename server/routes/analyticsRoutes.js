import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { getUserAnalytics } from '../controllers/analyticsController.js';

const router = express.Router();
router.use(protect);
router.get('/', getUserAnalytics);

export default router;
