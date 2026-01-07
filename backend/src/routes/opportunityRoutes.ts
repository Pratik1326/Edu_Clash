import express from 'express';
import { getOpportunities, createOpportunity } from '../controllers/opportunityController';
import { protect } from '../middleware/auth';

const router = express.Router();

router.use(protect);

router.get('/', getOpportunities);
router.post('/', protect, createOpportunity); // Admin only in production

export default router;

