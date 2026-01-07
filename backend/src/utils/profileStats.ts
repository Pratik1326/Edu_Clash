import { IUser } from "../models/User";

/* ---------- LEVEL LOGIC ---------- */
// Simple, scalable formula
export const calculateLevel = (xp: number) => {
  return Math.floor(xp / 100) + 1;
};

/* ---------- RANK LOGIC ---------- */
export const calculateRank = (level: number) => {
  if (level >= 20) return "Diamond";
  if (level >= 15) return "Platinum";
  if (level >= 10) return "Gold";
  if (level >= 5) return "Silver";
  return "Bronze";
};

/* ---------- XP CALCULATION ---------- */
export const calculateXP = (user: IUser) => {
  const duelXP = user.duelWins * 50 + user.duelLosses * 20;
  const streakXP = user.learningStreak * 10;

  return duelXP + streakXP;
};
