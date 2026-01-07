import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  username: string;
  email: string;
  password: string;
  name: string;

  bio?: string;
  interests?: string[];
  avatar?: string;

  // 🔥 Gamification
  xp: number;
  level: number;
  rank: "Bronze" | "Silver" | "Gold" | "Platinum" | "Diamond";
  learningStreak: number;
  lastActiveDate?: Date;

  // Duel stats
  duelWins: number;
  duelLosses: number;
  totalDuels: number;
  problemSolved: number;

  leaderboardRank: number;
  badges: string[];

  location?: {
    country?: string;
    state?: string;
    district?: string;
  };

  opportunitiesUnlocked: boolean;
  createdAt: Date;
  updatedAt: Date;

  // 🔁 streak helper
  updateDailyStreak: () => void;
}

const UserSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },

    bio: {
      type: String,
      maxlength: 500,
    },
    interests: {
      type: [String],
      default: [],
    },
    avatar: {
      type: String,
    },

    // 🎮 GAMIFICATION
    xp: {
      type: Number,
      default: 0,
    },
    level: {
      type: Number,
      default: 1,
    },
    rank: {
      type: String,
      enum: ["Bronze", "Silver", "Gold", "Platinum", "Diamond"],
      default: "Bronze",
    },
    learningStreak: {
      type: Number,
      default: 0,
    },
    lastActiveDate: {
      type: Date,
    },

    // ⚔ Duel stats
    duelWins: {
      type: Number,
      default: 0,
    },
    duelLosses: {
      type: Number,
      default: 0,
    },
    totalDuels: {
      type: Number,
      default: 0,
    },
    problemSolved: {
      type: Number,
      default: 0,
    },

    leaderboardRank: {
      type: Number,
      default: 0,
      index: true,
    },

    badges: {
      type: [String],
      default: [],
    },

    location: {
      country: { type: String, index: true },
      state: { type: String, index: true },
      district: { type: String, index: true },
    },

    opportunitiesUnlocked: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

/* --------------------------------------------------
   🔁 DAILY STREAK LOGIC (SAFE & TIMEZONE-PROOF)
--------------------------------------------------- */
UserSchema.methods.updateDailyStreak = function () {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (!this.lastActiveDate) {
    this.learningStreak = 1;
  } else {
    const last = new Date(this.lastActiveDate);
    last.setHours(0, 0, 0, 0);

    const diffDays =
      (today.getTime() - last.getTime()) / (1000 * 60 * 60 * 24);

    if (diffDays === 1) {
      this.learningStreak += 1; // 🔥 continue streak
    } else if (diffDays > 1) {
      this.learningStreak = 1; // ❌ streak broken
    }
    // diffDays === 0 → same day → do nothing
  }

  this.lastActiveDate = new Date();
};

/**
 * NOTES:
 * - Existing users auto-get defaults
 * - No migration required
 * - Streak logic is centralized & reusable
 */

export default mongoose.model<IUser>("User", UserSchema);
