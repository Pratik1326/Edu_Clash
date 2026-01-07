"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUsersForChallenge = exports.updateProfile = exports.getUserProfile = void 0;
const User_1 = __importDefault(require("../models/User"));
// Get user profile
const getUserProfile = async (req, res) => {
    try {
        const { username } = req.params;
        const user = await User_1.default.findOne({ username }).select('-password');
        if (!user) {
            res.status(404).json({ success: false, message: 'User not found' });
            return;
        }
        res.json({
            success: true,
            user: {
                id: user._id,
                username: user.username,
                name: user.name,
                bio: user.bio,
                interests: user.interests,
                avatar: user.avatar,
                learningStreak: user.learningStreak,
                duelWins: user.duelWins,
                duelLosses: user.duelLosses,
                totalDuels: user.totalDuels,
                problemSolved: user.problemSolved,
                leaderboardRank: user.leaderboardRank,
                badges: user.badges,
                location: user.location,
                opportunitiesUnlocked: user.opportunitiesUnlocked,
                createdAt: user.createdAt,
            },
        });
    }
    catch (error) {
        console.error('Get user profile error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
exports.getUserProfile = getUserProfile;
// Update user profile
const updateProfile = async (req, res) => {
    try {
        const userId = req.user?.id;
        const { name, bio, interests, location } = req.body;
        const user = await User_1.default.findById(userId);
        if (!user) {
            res.status(404).json({ success: false, message: 'User not found' });
            return;
        }
        if (name)
            user.name = name;
        if (bio !== undefined)
            user.bio = bio;
        if (interests)
            user.interests = interests;
        if (location)
            user.location = location;
        await user.save();
        res.json({
            success: true,
            message: 'Profile updated',
            user: {
                id: user._id,
                username: user.username,
                name: user.name,
                bio: user.bio,
                interests: user.interests,
                location: user.location,
            },
        });
    }
    catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
exports.updateProfile = updateProfile;
// Get users for leaderboard (for challenging)
const getUsersForChallenge = async (req, res) => {
    try {
        const { limit = 50 } = req.query;
        const users = await User_1.default.find()
            .select('username name avatar duelWins leaderboardRank')
            .sort({ leaderboardRank: 1, duelWins: -1 })
            .limit(Number(limit));
        res.json({
            success: true,
            users: users.map((user) => ({
                id: user._id,
                username: user.username,
                name: user.name,
                avatar: user.avatar,
                duelWins: user.duelWins,
                leaderboardRank: user.leaderboardRank,
            })),
        });
    }
    catch (error) {
        console.error('Get users for challenge error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
exports.getUsersForChallenge = getUsersForChallenge;
