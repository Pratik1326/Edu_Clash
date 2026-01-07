"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rewardUser = exports.updateStreak = exports.addXP = exports.calculateRank = exports.XP_ACTIONS = exports.RANKS = exports.XP_PER_LEVEL = void 0;
/* ------------------ CONFIG ------------------ */
// XP required per level
// (keep flat for now, can be scaled later if needed)
exports.XP_PER_LEVEL = 100;
// Rank thresholds
exports.RANKS = [
    { name: "Bronze", minLevel: 1 },
    { name: "Silver", minLevel: 5 },
    { name: "Gold", minLevel: 10 },
    { name: "Platinum", minLevel: 20 },
    { name: "Diamond", minLevel: 35 },
];
/* ------------------ XP ACTIONS ------------------ */
exports.XP_ACTIONS = {
    DUEL_WIN: 50,
    DUEL_LOSS: 20,
    PROBLEM_SOLVED: 10,
    DAILY_LOGIN: 5,
};
/* ------------------ CORE FUNCTIONS ------------------ */
/**
 * Calculate rank based on level
 */
const calculateRank = (level) => {
    let currentRank = "Bronze";
    for (const rank of exports.RANKS) {
        if (level >= rank.minLevel) {
            currentRank = rank.name;
        }
    }
    return currentRank;
};
exports.calculateRank = calculateRank;
/**
 * Add XP and handle level-ups + rank updates
 */
const addXP = (user, xpToAdd) => {
    user.xp += xpToAdd;
    let leveledUp = false;
    while (user.xp >= exports.XP_PER_LEVEL) {
        user.xp -= exports.XP_PER_LEVEL;
        user.level += 1;
        leveledUp = true;
    }
    const newRank = (0, exports.calculateRank)(user.level);
    if (newRank !== user.rank) {
        user.rank = newRank;
    }
    return {
        leveledUp,
        level: user.level,
        rank: user.rank,
        xp: user.xp,
    };
};
exports.addXP = addXP;
/**
 * Update daily learning streak
 * - continues if last active was yesterday
 * - resets if gap > 1 day
 * - unchanged if same day
 */
const updateStreak = (user) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const last = user.lastActiveDate
        ? new Date(user.lastActiveDate)
        : null;
    if (!last) {
        user.learningStreak = 1;
    }
    else {
        last.setHours(0, 0, 0, 0);
        const diffDays = (today.getTime() - last.getTime()) / (1000 * 60 * 60 * 24);
        if (diffDays === 1) {
            user.learningStreak += 1;
        }
        else if (diffDays > 1) {
            user.learningStreak = 1;
        }
        // diffDays === 0 → same day → no change
    }
    user.lastActiveDate = new Date();
};
exports.updateStreak = updateStreak;
/**
 * Award XP + update streak in one safe call
 */
const rewardUser = (user, action) => {
    (0, exports.updateStreak)(user);
    return (0, exports.addXP)(user, exports.XP_ACTIONS[action]);
};
exports.rewardUser = rewardUser;
