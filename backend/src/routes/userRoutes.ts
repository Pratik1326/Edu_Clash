import express from 'express';
import {
  getUserProfile,
  updateProfile,
  getUsersForChallenge,
} from '../controllers/userController';
import { protect } from '../middleware/auth';

const router = express.Router();

router.get('/challenge', protect, getUsersForChallenge);
router.get('/:username', getUserProfile);
router.put('/profile', protect, updateProfile);

export default router;

