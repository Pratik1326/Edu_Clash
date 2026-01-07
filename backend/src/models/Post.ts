import mongoose, { Schema, Document } from 'mongoose';

export interface IPost extends Document {
  author: mongoose.Types.ObjectId;
  type: 'video' | 'post' | 'thread' | 'poll';
  title: string;
  content?: string;
  videoUrl?: string;
  thumbnail?: string;
  pollOptions?: {
    option: string;
    votes: number;
  }[];
  likes: mongoose.Types.ObjectId[];
  comments: mongoose.Types.ObjectId[];
  saves: mongoose.Types.ObjectId[];
  isFlagged: boolean;
  flaggedReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PostSchema: Schema = new Schema(
  {
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['video', 'post', 'thread', 'poll'],
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
    },
    videoUrl: {
      type: String,
    },
    thumbnail: {
      type: String,
    },
    pollOptions: [{
      option: String,
      votes: {
        type: Number,
        default: 0,
      },
    }],
    likes: [{
      type: Schema.Types.ObjectId,
      ref: 'User',
    }],
    comments: [{
      type: Schema.Types.ObjectId,
      ref: 'Comment',
    }],
    saves: [{
      type: Schema.Types.ObjectId,
      ref: 'User',
    }],
    isFlagged: {
      type: Boolean,
      default: false,
    },
    flaggedReason: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

PostSchema.index({ author: 1, createdAt: -1 });
PostSchema.index({ type: 1, createdAt: -1 });

export default mongoose.model<IPost>('Post', PostSchema);

