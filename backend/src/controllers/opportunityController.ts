import { Response } from 'express';
import Opportunity from '../models/Opportunity';
import User from '../models/User';
import { AuthRequest } from '../types/auth';

// Get all opportunities
export const getOpportunities = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const user = await User.findById(userId);

    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    // Get opportunities user is eligible for
    const opportunities = await Opportunity.find({ isActive: true });

    const eligibleOpportunities = opportunities.filter((opp) => {
      return (
        user.duelWins >= opp.requirements.minDuelsWon &&
        (opp.requirements.minLeaderboardRank === 0 ||
          user.leaderboardRank <= opp.requirements.minLeaderboardRank)
      );
    });

    res.json({
      success: true,
      opportunities: eligibleOpportunities,
      allOpportunities: opportunities,
      userEligible: user.opportunitiesUnlocked,
    });
  } catch (error) {
    console.error('Get opportunities error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Create opportunity (admin only - placeholder)
export const createOpportunity = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, company, type, description, requirements, location } = req.body;

    const opportunity = new Opportunity({
      title,
      company,
      type,
      description,
      requirements: {
        minDuelsWon: requirements?.minDuelsWon || 0,
        minLeaderboardRank: requirements?.minLeaderboardRank || 0,
        skills: requirements?.skills || [],
      },
      location,
    });

    await opportunity.save();

    res.status(201).json({
      success: true,
      message: 'Opportunity created',
      opportunity,
    });
  } catch (error) {
    console.error('Create opportunity error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

