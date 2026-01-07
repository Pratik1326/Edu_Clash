"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateLeaderboard = exports.getRegionalLeaderboard = exports.getGlobalLeaderboard = void 0;
const User_1 = __importDefault(require("../models/User"));
const Leaderboard_1 = __importDefault(require("../models/Leaderboard"));
/**
 * Get Global Leaderboard
 * Category: duels | problems
 */
const getGlobalLeaderboard = async (req, res) => {
    try {
        const category = req.query.category === "problems" ? "problems" : "duels";
        const limit = Number(req.query.limit) || 100;
        const sortField = category === "duels" ? "duelWins" : "problemSolved";
        const users = await User_1.default.find()
            .select("username name avatar duelWins duelLosses problemSolved badges")
            .sort({ [sortField]: -1, totalDuels: -1 })
            .limit(limit);
        const leaderboard = users.map((user, index) => ({
            rank: index + 1,
            username: user.username,
            name: user.name,
            avatar: user.avatar,
            score: category === "duels" ? user.duelWins : user.problemSolved,
            duelWins: user.duelWins,
            duelLosses: user.duelLosses,
            problemSolved: user.problemSolved,
            badges: user.badges,
        }));
        res.json({
            success: true,
            type: "global",
            category,
            leaderboard,
        });
    }
    catch (error) {
        console.error("Get global leaderboard error:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};
exports.getGlobalLeaderboard = getGlobalLeaderboard;
/**
 * Get Regional Leaderboard
 */
const getRegionalLeaderboard = async (req, res) => {
    try {
        const category = req.query.category === "problems" ? "problems" : "duels";
        const limit = Number(req.query.limit) || 100;
        const query = {};
        if (req.query.country)
            query["location.country"] = req.query.country;
        if (req.query.state)
            query["location.state"] = req.query.state;
        if (req.query.district)
            query["location.district"] = req.query.district;
        const sortField = category === "duels" ? "duelWins" : "problemSolved";
        const users = await User_1.default.find(query)
            .select("username name avatar duelWins duelLosses problemSolved badges location")
            .sort({ [sortField]: -1, totalDuels: -1 })
            .limit(limit);
        const leaderboard = users.map((user, index) => ({
            rank: index + 1,
            username: user.username,
            name: user.name,
            avatar: user.avatar,
            score: category === "duels" ? user.duelWins : user.problemSolved,
            duelWins: user.duelWins,
            duelLosses: user.duelLosses,
            problemSolved: user.problemSolved,
            badges: user.badges,
            location: user.location,
        }));
        res.json({
            success: true,
            type: "regional",
            category,
            filters: {
                country: req.query.country,
                state: req.query.state,
                district: req.query.district,
            },
            leaderboard,
        });
    }
    catch (error) {
        console.error("Get regional leaderboard error:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};
exports.getRegionalLeaderboard = getRegionalLeaderboard;
/**
 * Update Leaderboard Rankings
 * Call this AFTER duel completion
 */
const updateLeaderboard = async () => {
    try {
        // ===== DUEL LEADERBOARD =====
        const duelUsers = await User_1.default.find()
            .select("_id duelWins duelLosses totalDuels")
            .sort({ duelWins: -1, totalDuels: -1 });
        for (let i = 0; i < duelUsers.length; i++) {
            const user = duelUsers[i];
            await Leaderboard_1.default.findOneAndUpdate({ userId: user._id, type: "global", category: "duels" }, {
                userId: user._id,
                type: "global",
                category: "duels",
                rank: i + 1,
                score: user.duelWins,
            }, { upsert: true });
            // Sync rank back to User document
            await User_1.default.findByIdAndUpdate(user._id, {
                leaderboardRank: i + 1,
            });
        }
        // ===== PROBLEM SOLVING LEADERBOARD =====
        const problemUsers = await User_1.default.find()
            .select("_id problemSolved")
            .sort({ problemSolved: -1 });
        for (let i = 0; i < problemUsers.length; i++) {
            const user = problemUsers[i];
            await Leaderboard_1.default.findOneAndUpdate({ userId: user._id, type: "global", category: "problems" }, {
                userId: user._id,
                type: "global",
                category: "problems",
                rank: i + 1,
                score: user.problemSolved,
            }, { upsert: true });
        }
    }
    catch (error) {
        console.error("Update leaderboard error:", error);
    }
};
exports.updateLeaderboard = updateLeaderboard;
