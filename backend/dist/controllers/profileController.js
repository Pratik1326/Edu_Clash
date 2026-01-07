"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMyProfile = void 0;
const User_1 = __importDefault(require("../models/User"));
const getMyProfile = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ success: false, message: "Unauthorized" });
            return;
        }
        const user = await User_1.default.findById(userId).select("-password");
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
    }
    catch (err) {
        console.error("Profile fetch error:", err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};
exports.getMyProfile = getMyProfile;
