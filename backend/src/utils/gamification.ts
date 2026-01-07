import { IUser } from "../models/User";

/* ------------------ CONFIG ------------------ */

// XP required per level
// (keep flat for now, can be scaled later if needed)
export const XP_PER_LEVEL = 100;

// Rank names (single source of truth)
export type RankName =
  | "Bronze"
  | "Silver"
  | "Gold"
  | "Platinum"
  | "Diamond";

// Rank thresholds
export const RANKS: { name: RankName; minLevel: number }[] = [
  { name: "Bronze", minLevel: 1 },
  { name: "Silver", minLevel: 5 },
  { name: "Gold", minLevel: 10 },
  { name: "Platinum", minLevel: 20 },
  { name: "Diamond", minLevel: 35 },
];

/* ------------------ XP ACTIONS ------------------ */

export const XP_ACTIONS = {
  DUEL_WIN: 50,
  DUEL_LOSS: 20,
  PROBLEM_SOLVED: 10,
  DAILY_LOGIN: 5,
} as const;

/* ------------------ CORE FUNCTIONS ------------------ */

/**
 * Calculate rank based on level
 */
export const calculateRank = (level: number): RankName => {
  let currentRank: RankName = "Bronze";

  for (const rank of RANKS) {
    if (level >= rank.minLevel) {
      currentRank = rank.name;
    }
  }

  return currentRank;
};

/**
 * Add XP and handle level-ups + rank updates
 */
export const addXP = (user: IUser, xpToAdd: number) => {
  user.xp += xpToAdd;

  let leveledUp = false;

  while (user.xp >= XP_PER_LEVEL) {
    user.xp -= XP_PER_LEVEL;
    user.level += 1;
    leveledUp = true;
  }

  const newRank = calculateRank(user.level);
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

/**
 * Update daily learning streak
 * - continues if last active was yesterday
 * - resets if gap > 1 day
 * - unchanged if same day
 */
export const updateStreak = (user: IUser) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const last = user.lastActiveDate
    ? new Date(user.lastActiveDate)
    : null;

  if (!last) {
    user.learningStreak = 1;
  } else {
    last.setHours(0, 0, 0, 0);

    const diffDays =
      (today.getTime() - last.getTime()) / (1000 * 60 * 60 * 24);

    if (diffDays === 1) {
      user.learningStreak += 1;
    } else if (diffDays > 1) {
      user.learningStreak = 1;
    }
    // diffDays === 0 → same day → no change
  }

  user.lastActiveDate = new Date();
};

/**
 * Award XP + update streak in one safe call
 */
export const rewardUser = (
  user: IUser,
  action: keyof typeof XP_ACTIONS
) => {
  updateStreak(user);
  return addXP(user, XP_ACTIONS[action]);
};
