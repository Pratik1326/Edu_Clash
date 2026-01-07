import express from 'express';
import { body } from 'express-validator';
import {
  challengeUser,
  acceptDuel,
  submitDuelCode,
  getDuel,
  getMyDuels,
  cancelDuel,
  declineDuel,
} from '../controllers/duelController';
import { protect } from '../middleware/auth';

const router = express.Router();

// All routes require authentication
router.use(protect);

router.post(
  '/challenge',
  [
    body('opponentId').notEmpty().withMessage('Opponent ID required'),
    body('difficulty').optional().isIn(['easy', 'medium', 'hard']),
  ],
  challengeUser
);

router.post('/:duelId/accept', acceptDuel);
router.post('/:duelId/cancel', cancelDuel);
router.post('/:duelId/decline', declineDuel);

router.post(
  '/:duelId/submit',
  [
    body('code').notEmpty().withMessage('Code is required'),
    body('language')
      .isIn(['java', 'cpp', 'python'])
      .withMessage('Invalid language'),
  ],
  submitDuelCode
);

router.get('/:duelId', getDuel);
router.get('/', getMyDuels);

export default router;
