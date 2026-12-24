import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { listCampusDrives, registerForDrive } from '../controllers/placementController.js';

const router = express.Router();
router.use(protect);
router.get('/drives', listCampusDrives);
router.post('/drives/:id/register', registerForDrive);

export default router;
