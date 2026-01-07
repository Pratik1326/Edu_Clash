import { Response } from "express";
import { AuthRequest } from "../types/auth";
import User from "../models/User";

export const getMyProfile = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const user = await User.findById(userId).select("-password");

    if (!user) {
      res.status(404).json({ success: false, message: "User not found" });
      return;
    }

    res.json({
      success: true,
      profile: {
        id: user._id,
        username: user.username,
        name: user.name,
        avatar: user.avatar,
        bio: user.bio,

        // 🔥 GAMIFICATION (single source of truth)
        xp: user.xp,
        level: user.level,
        rank: user.rank,
        streak: user.learningStreak,

        duels: {
          wins: user.duelWins,
          losses: user.duelLosses,
          total: user.totalDuels,
        },

        badges: user.badges,
        opportunitiesUnlocked: user.opportunitiesUnlocked,
        joinedAt: user.createdAt,
      },
    });
  } catch (err) {
    console.error("Profile fetch error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
