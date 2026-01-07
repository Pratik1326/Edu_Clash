"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createOpportunity = exports.getOpportunities = void 0;
const Opportunity_1 = __importDefault(require("../models/Opportunity"));
const User_1 = __importDefault(require("../models/User"));
// Get all opportunities
const getOpportunities = async (req, res) => {
    try {
        const userId = req.user?.id;
        const user = await User_1.default.findById(userId);
        if (!user) {
            res.status(404).json({ success: false, message: 'User not found' });
            return;
        }
        // Get opportunities user is eligible for
        const opportunities = await Opportunity_1.default.find({ isActive: true });
        const eligibleOpportunities = opportunities.filter((opp) => {
            return (user.duelWins >= opp.requirements.minDuelsWon &&
                (opp.requirements.minLeaderboardRank === 0 ||
                    user.leaderboardRank <= opp.requirements.minLeaderboardRank));
        });
        res.json({
            success: true,
            opportunities: eligibleOpportunities,
            allOpportunities: opportunities,
            userEligible: user.opportunitiesUnlocked,
        });
    }
    catch (error) {
        console.error('Get opportunities error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
exports.getOpportunities = getOpportunities;
// Create opportunity (admin only - placeholder)
const createOpportunity = async (req, res) => {
    try {
        const { title, company, type, description, requirements, location } = req.body;
        const opportunity = new Opportunity_1.default({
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
    }
    catch (error) {
        console.error('Create opportunity error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
exports.createOpportunity = createOpportunity;
