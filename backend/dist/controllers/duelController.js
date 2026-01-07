"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMyDuels = exports.getDuel = exports.declineDuel = exports.cancelDuel = exports.submitDuelCode = exports.acceptDuel = exports.challengeUser = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const Duel_1 = __importDefault(require("../models/Duel"));
const User_1 = __importDefault(require("../models/User"));
const openai_1 = require("../utils/openai");
const codeExecutor_1 = require("../utils/codeExecutor");
const socketStore_1 = require("../socket/socketStore");
const gamification_1 = require("../utils/gamification");
/* ---------------- CHALLENGE USER ---------------- */
const challengeUser = async (req, res) => {
    try {
        const { opponentId, difficulty = "medium" } = req.body;
        const challengerId = req.user.id;
        if (challengerId === opponentId) {
            res.status(400).json({
                success: false,
                message: "You cannot challenge yourself",
            });
            return;
        }
        // ❗ block multiple active/pending duels
        const existing = await Duel_1.default.findOne({
            status: { $in: ["pending", "active"] },
            $or: [{ challenger: challengerId }, { opponent: challengerId }],
        });
        if (existing) {
            res.status(400).json({
                success: false,
                message: "You already have a duel running. Finish it before starting a new one.",
                duelId: existing._id,
            });
            return;
        }
        const opponent = await User_1.default.findById(opponentId);
        if (!opponent) {
            res.status(404).json({ success: false, message: "Opponent not found" });
            return;
        }
        // Check if opponent has a pending/active duel
        const opponentDuel = await Duel_1.default.findOne({
            status: { $in: ["pending", "active"] },
            $or: [{ challenger: opponentId }, { opponent: opponentId }],
        });
        if (opponentDuel) {
            res.status(400).json({
                success: false,
                message: "This player is already in a duel. Try someone else.",
            });
            return;
        }
        const problem = await (0, openai_1.generateDuelProblem)(difficulty);
        const duel = await Duel_1.default.create({
            challenger: challengerId,
            opponent: opponentId,
            status: "pending",
            problem,
        });
        (0, socketStore_1.getSocketIO)()
            .to(`user-${opponentId}`)
            .emit("duel:challenged", { duelId: duel._id });
        res.status(201).json({ success: true, duel });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};
exports.challengeUser = challengeUser;
/* ---------------- ACCEPT DUEL ---------------- */
const acceptDuel = async (req, res) => {
    const duel = await Duel_1.default.findById(req.params.duelId);
    if (!duel) {
        res.status(404).json({ success: false, message: "Duel not found" });
        return;
    }
    if (duel.opponent.toString() !== req.user.id) {
        res.status(403).json({ success: false, message: "This challenge is not for you" });
        return;
    }
    if (duel.status !== "pending") {
        res.status(400).json({ success: false, message: "This duel has already started or ended" });
        return;
    }
    duel.status = "active";
    duel.startedAt = new Date();
    await duel.save();
    (0, socketStore_1.getSocketIO)()
        .to(`duel-${duel._id}`)
        .emit("duel:started", duel);
    res.json({ success: true, duel });
};
exports.acceptDuel = acceptDuel;
/* ---------------- SUBMIT CODE ---------------- */
const submitDuelCode = async (req, res) => {
    const { duelId } = req.params;
    const { code, language } = req.body;
    const userId = req.user.id;
    const duel = await Duel_1.default.findById(duelId);
    if (!duel) {
        res.status(404).json({ success: false, message: "Duel not found" });
        return;
    }
    if (duel.status !== "active") {
        res.status(400).json({ success: false, message: "Wait for the opponent to accept the challenge" });
        return;
    }
    if (duel.submissions.some(s => s.userId.toString() === userId)) {
        res.status(400).json({ success: false, message: "You already submitted your solution" });
        return;
    }
    const testCases = [
        ...duel.problem.sampleTestCases,
        ...duel.problem.hiddenTestCases,
    ];
    const results = await (0, codeExecutor_1.executeCode)(code, language, testCases, duel.problem.timeLimit);
    const passed = results.filter(r => r.passed).length;
    const executionTime = Math.max(...results.map(r => r.executionTime));
    duel.submissions.push({
        userId: new mongoose_1.default.Types.ObjectId(userId),
        code,
        language,
        testCasesPassed: passed,
        totalTestCases: testCases.length,
        executionTime,
        submittedAt: new Date(),
    });
    (0, socketStore_1.getSocketIO)().to(`duel-${duel._id}`).emit("duel:submission", { duelId });
    if (duel.submissions.length === 2) {
        duel.status = "completed";
        duel.endedAt = new Date();
        const [s1, s2] = duel.submissions;
        // Winner logic: more test cases passed, then faster execution time
        if (s1.testCasesPassed > s2.testCasesPassed) {
            duel.winner = s1.userId;
        }
        else if (s2.testCasesPassed > s1.testCasesPassed) {
            duel.winner = s2.userId;
        }
        else {
            // Tie on test cases → faster execution wins
            duel.winner = s1.executionTime < s2.executionTime ? s1.userId : s2.userId;
        }
        (0, socketStore_1.getSocketIO)()
            .to(`duel-${duel._id}`)
            .emit("duel:completed", { duelId, winner: duel.winner });
        // Reward winner
        const winnerUser = await User_1.default.findById(duel.winner);
        if (winnerUser) {
            (0, gamification_1.rewardUser)(winnerUser, "DUEL_WIN");
            await winnerUser.save();
        }
    }
    await duel.save();
    res.json({ success: true, duel });
};
exports.submitDuelCode = submitDuelCode;
/* ---------------- CANCEL DUEL (CHALLENGER ONLY) ---------------- */
const cancelDuel = async (req, res) => {
    try {
        const duel = await Duel_1.default.findById(req.params.duelId);
        if (!duel) {
            res.status(404).json({ success: false, message: "Duel not found" });
            return;
        }
        if (duel.challenger.toString() !== req.user.id) {
            res.status(403).json({ success: false, message: "Only the challenger can cancel this duel" });
            return;
        }
        if (duel.status !== "pending") {
            res.status(400).json({ success: false, message: "You can only cancel pending duels" });
            return;
        }
        duel.status = "cancelled";
        await duel.save();
        (0, socketStore_1.getSocketIO)()
            .to(`user-${duel.opponent}`)
            .emit("duel:cancelled", { duelId: duel._id });
        res.json({ success: true, message: "Duel cancelled" });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Failed to cancel duel" });
    }
};
exports.cancelDuel = cancelDuel;
/* ---------------- DECLINE DUEL (OPPONENT ONLY) ---------------- */
const declineDuel = async (req, res) => {
    try {
        const duel = await Duel_1.default.findById(req.params.duelId);
        if (!duel) {
            res.status(404).json({ success: false, message: "Duel not found" });
            return;
        }
        if (duel.opponent.toString() !== req.user.id) {
            res.status(403).json({ success: false, message: "Only the opponent can decline this duel" });
            return;
        }
        if (duel.status !== "pending") {
            res.status(400).json({ success: false, message: "This duel has already started or ended" });
            return;
        }
        duel.status = "cancelled";
        await duel.save();
        (0, socketStore_1.getSocketIO)()
            .to(`user-${duel.challenger}`)
            .emit("duel:declined", { duelId: duel._id });
        res.json({ success: true, message: "Duel declined" });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Failed to decline duel" });
    }
};
exports.declineDuel = declineDuel;
/* ---------------- GET DUEL BY ID ---------------- */
const getDuel = async (req, res) => {
    try {
        const duel = await Duel_1.default.findById(req.params.duelId)
            .populate("challenger", "username name avatar")
            .populate("opponent", "username name avatar");
        if (!duel) {
            res.status(404).json({ success: false, message: "Duel not found" });
            return;
        }
        // Hide hidden test cases if duel is not completed
        let duelData = duel.toObject();
        if (duel.status !== "completed") {
            duelData.problem.hiddenTestCases = [];
        }
        res.json({ success: true, duel: duelData });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Failed to fetch duel" });
    }
};
exports.getDuel = getDuel;
/* ---------------- GET MY DUELS ---------------- */
const getMyDuels = async (req, res) => {
    try {
        const userId = req.user.id;
        const duels = await Duel_1.default.find({
            $or: [{ challenger: userId }, { opponent: userId }],
        })
            .populate("challenger", "username name avatar")
            .populate("opponent", "username name avatar")
            .sort({ createdAt: -1 })
            .limit(50);
        res.json({ success: true, duels });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Failed to fetch duels" });
    }
};
exports.getMyDuels = getMyDuels;
