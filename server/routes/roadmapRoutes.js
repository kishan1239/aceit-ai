import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
    generateRoadmap,
    listRoadmaps,
    getRoadmapById,
    toggleRoadmapTask,
    deleteRoadmap,
} from '../controllers/roadmapController.js';

const router = express.Router();
router.use(protect);
router.get('/', listRoadmaps);
router.post('/generate', generateRoadmap);
router.get('/:id', getRoadmapById);
router.patch('/:id/tasks', toggleRoadmapTask);
router.delete('/:id', deleteRoadmap);

export default router;
