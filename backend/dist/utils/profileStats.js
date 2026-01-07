"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateXP = exports.calculateRank = exports.calculateLevel = void 0;
/* ---------- LEVEL LOGIC ---------- */
// Simple, scalable formula
const calculateLevel = (xp) => {
    return Math.floor(xp / 100) + 1;
};
exports.calculateLevel = calculateLevel;
/* ---------- RANK LOGIC ---------- */
const calculateRank = (level) => {
    if (level >= 20)
        return "Diamond";
    if (level >= 15)
        return "Platinum";
    if (level >= 10)
        return "Gold";
    if (level >= 5)
        return "Silver";
    return "Bronze";
};
exports.calculateRank = calculateRank;
/* ---------- XP CALCULATION ---------- */
const calculateXP = (user) => {
    const duelXP = user.duelWins * 50 + user.duelLosses * 20;
    const streakXP = user.learningStreak * 10;
    return duelXP + streakXP;
};
exports.calculateXP = calculateXP;
