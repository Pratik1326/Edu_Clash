import { Response } from 'express';
import Post from '../models/Post';
import Comment from '../models/Comment';
import { AuthRequest } from '../types/auth';

// Get all posts (home feed)
export const getPosts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { type, limit = 20, skip = 0 } = req.query;

    const query: any = {};
    if (type) {
      query.type = type;
    }

    const posts = await Post.find(query)
      .populate('author', 'username name avatar')
      .populate({
        path: 'comments',
        populate: { path: 'author', select: 'username name avatar' },
        options: { limit: 3 },
      })
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip(Number(skip));

    res.json({
      success: true,
      posts,
    });
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Create a post
export const createPost = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { type, title, content, videoUrl, thumbnail, pollOptions } = req.body;
    const authorId = req.user?.id;

    if (!type || !title) {
      res.status(400).json({ success: false, message: 'Type and title required' });
      return;
    }

    const post = new Post({
      author: authorId,
      type,
      title,
      content,
      videoUrl,
      thumbnail,
      pollOptions: pollOptions?.map((opt: string) => ({ option: opt, votes: 0 })),
    });

    await post.save();
    await post.populate('author', 'username name avatar');

    res.status(201).json({
      success: true,
      message: 'Post created',
      post,
    });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Like/Unlike a post
export const toggleLike = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { postId } = req.params;
    const userId = req.user?.id;

    const post = await Post.findById(postId);
    if (!post) {
      res.status(404).json({ success: false, message: 'Post not found' });
      return;
    }

    const likeIndex = post.likes.findIndex(
      (id) => id.toString() === userId
    );

    if (likeIndex > -1) {
      post.likes.splice(likeIndex, 1);
    } else {
      post.likes.push(userId as any);
    }

    await post.save();

    res.json({
      success: true,
      liked: likeIndex === -1,
      likesCount: post.likes.length,
    });
  } catch (error) {
    console.error('Toggle like error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Save/Unsave a post
export const toggleSave = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { postId } = req.params;
    const userId = req.user?.id;

    const post = await Post.findById(postId);
    if (!post) {
      res.status(404).json({ success: false, message: 'Post not found' });
      return;
    }

    const saveIndex = post.saves.findIndex(
      (id) => id.toString() === userId
    );

    if (saveIndex > -1) {
      post.saves.splice(saveIndex, 1);
    } else {
      post.saves.push(userId as any);
    }

    await post.save();

    res.json({
      success: true,
      saved: saveIndex === -1,
    });
  } catch (error) {
    console.error('Toggle save error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Add comment
export const addComment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { postId } = req.params;
    const { content, parentCommentId } = req.body;
    const authorId = req.user?.id;

    if (!content) {
      res.status(400).json({ success: false, message: 'Content required' });
      return;
    }

    const post = await Post.findById(postId);
    if (!post) {
      res.status(404).json({ success: false, message: 'Post not found' });
      return;
    }

    const comment = new Comment({
      author: authorId,
      post: postId,
      content,
      parentComment: parentCommentId,
    });

    await comment.save();

    post.comments.push(comment._id);
    await post.save();

    await comment.populate('author', 'username name avatar');

    res.status(201).json({
      success: true,
      message: 'Comment added',
      comment,
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Vote on poll
export const votePoll = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { postId } = req.params;
    const { optionIndex } = req.body;
    const userId = req.user?.id;

    const post = await Post.findById(postId);
    if (!post || post.type !== 'poll') {
      res.status(404).json({ success: false, message: 'Poll not found' });
      return;
    }

    if (optionIndex === undefined || optionIndex < 0 || optionIndex >= post.pollOptions!.length) {
      res.status(400).json({ success: false, message: 'Invalid option' });
      return;
    }

    // Simple voting (can be enhanced to prevent multiple votes)
    post.pollOptions![optionIndex].votes += 1;
    await post.save();

    res.json({
      success: true,
      message: 'Vote recorded',
      pollOptions: post.pollOptions,
    });
  } catch (error) {
    console.error('Vote poll error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

