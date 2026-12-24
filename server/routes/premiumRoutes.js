import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
    getPublicPremiumPlan,
    getPremiumOverview,
    createPremiumOrder,
    submitUtrReference,
    cancelPremiumOrder,
    getPremiumPayments,
} from '../controllers/premiumController.js';

const router = express.Router();
router.get('/plan', getPublicPremiumPlan);
router.use(protect);
router.get('/', getPremiumOverview);
router.post('/orders', createPremiumOrder);
router.post('/orders/:id/utr', submitUtrReference);
router.post('/orders/:id/cancel', cancelPremiumOrder);
router.get('/payments', getPremiumPayments);
export default router;
