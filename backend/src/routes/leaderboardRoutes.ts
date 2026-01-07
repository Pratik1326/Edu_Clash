import express from 'express';
import {
  getGlobalLeaderboard,
  getRegionalLeaderboard,
} from '../controllers/leaderboardController';
import { protect } from '../middleware/auth';


const router = express.Router();

router.use(protect);

router.get('/global', getGlobalLeaderboard);
router.get('/regional', getRegionalLeaderboard);

export default router;

