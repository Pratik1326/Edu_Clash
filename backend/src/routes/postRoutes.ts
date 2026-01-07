import express from 'express';
import {
  getPosts,
  createPost,
  toggleLike,
  toggleSave,
  addComment,
  votePoll,
} from '../controllers/postController';
import { protect } from '../middleware/auth';

const router = express.Router();

router.get('/', getPosts);
router.post('/', protect, createPost);
router.post('/:postId/like', protect, toggleLike);
router.post('/:postId/save', protect, toggleSave);
router.post('/:postId/comment', protect, addComment);
router.post('/:postId/vote', protect, votePoll);

export default router;

