import { IUser } from '../models/User';

// Badge definitions
export const BADGES = {
  FIRST_WIN: 'First Win',
  STREAK_MASTER: 'Streak Master',
  CODE_WARRIOR: 'Code Warrior',
  PROBLEM_SOLVER: 'Problem Solver',
  SPEED_DEMON: 'Speed Demon',
  PRACTICE_MASTER: 'Practice Master',
  DUEL_LEGEND: 'Duel Legend',
  COMMENT_ENTHUSIAST: 'Comment Enthusiast',
  PERSISTENT_LEARNER: 'Persistent Learner',
} as const;

export type BadgeName = typeof BADGES[keyof typeof BADGES];

interface BadgeRequirement {
  name: BadgeName;
  description: string;
  check: (user: IUser) => boolean;
}

// Define badge requirements
export const BADGE_REQUIREMENTS: BadgeRequirement[] = [
  {
    name: BADGES.FIRST_WIN,
    description: 'Win your first duel',
    check: (user) => user.duelWins >= 1,
  },
  {
    name: BADGES.CODE_WARRIOR,
    description: 'Win 10 duels',
    check: (user) => user.duelWins >= 10,
  },
  {
    name: BADGES.DUEL_LEGEND,
    description: 'Win 50 duels',
    check: (user) => user.duelWins >= 50,
  },
  {
    name: BADGES.STREAK_MASTER,
    description: 'Maintain a 7-day learning streak',
    check: (user) => user.learningStreak >= 7,
  },
  {
    name: BADGES.PERSISTENT_LEARNER,
    description: 'Maintain a 30-day learning streak',
    check: (user) => user.learningStreak >= 30,
  },
  {
    name: BADGES.PROBLEM_SOLVER,
    description: 'Solve 20 practice problems',
    check: (user) => user.problemSolved >= 20,
  },
  {
    name: BADGES.PRACTICE_MASTER,
    description: 'Solve 100 practice problems',
    check: (user) => user.problemSolved >= 100,
  },
  {
    name: BADGES.SPEED_DEMON,
    description: 'Win a duel in under 5 minutes',
    // This will be awarded manually when a duel is won quickly
    check: () => false,
  },
  {
    name: BADGES.COMMENT_ENTHUSIAST,
    description: 'Post 50 comments on community posts',
    // This would need a comment count field in User model
    check: () => false,
  },
];

/**
 * Check and award badges to a user based on their current stats
 * @param user The user document
 * @returns Array of newly awarded badge names
 */
export async function checkAndAwardBadges(user: IUser): Promise<string[]> {
  const currentBadges = user.badges || [];
  const newBadges: string[] = [];

  for (const requirement of BADGE_REQUIREMENTS) {
    // Skip if user already has this badge
    if (currentBadges.includes(requirement.name)) {
      continue;
    }

    // Check if user meets requirement
    if (requirement.check(user)) {
      user.badges.push(requirement.name);
      newBadges.push(requirement.name);
    }
  }

  // Save if new badges were awarded
  if (newBadges.length > 0) {
    await user.save();
  }

  return newBadges;
}

/**
 * Manually award a specific badge to a user
 * @param user The user document
 * @param badgeName The badge to award
 */
export async function awardBadge(user: IUser, badgeName: BadgeName): Promise<boolean> {
  if (!user.badges.includes(badgeName)) {
    user.badges.push(badgeName);
    await user.save();
    return true;
  }
  return false;
}

/**
 * Get all badges with their requirements
 */
export function getAllBadges() {
  return BADGE_REQUIREMENTS.map(req => ({
    name: req.name,
    description: req.description,
  }));
}
