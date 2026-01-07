import mongoose, { Schema, Document } from 'mongoose';

export interface ILeaderboard extends Document {
  userId: mongoose.Types.ObjectId;
  type: 'global' | 'regional';
  category: 'duels' | 'problems';
  rank: number;
  score: number;
  location?: {
    country?: string;
    state?: string;
    district?: string;
  };
  updatedAt: Date;
}

const LeaderboardSchema: Schema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['global', 'regional'],
      required: true,
    },
    category: {
      type: String,
      enum: ['duels', 'problems'],
      required: true,
    },
    rank: {
      type: Number,
      required: true,
    },
    score: {
      type: Number,
      default: 0,
    },
    location: {
      country: String,
      state: String,
      district: String,
    },
  },
  {
    timestamps: { createdAt: false, updatedAt: true },
  }
);

LeaderboardSchema.index({ type: 1, category: 1, rank: 1 });
LeaderboardSchema.index({ userId: 1, type: 1, category: 1 });

export default mongoose.model<ILeaderboard>('Leaderboard', LeaderboardSchema);

