import { Response } from "express";
import mongoose from "mongoose";
import Duel from "../models/Duel";
import User from "../models/User";
import { AuthRequest } from "../types/auth";
import { generateDuelProblem } from "../utils/openai";
import { executeCode } from "../utils/codeExecutor";
import { getSocketIO } from "../socket/socketStore";
import { rewardUser } from "../utils/gamification";
import { checkAndAwardBadges } from "../utils/badgeSystem";

/* ---------------- CHALLENGE USER ---------------- */
export const challengeUser = async (
  req: AuthRequest<{}, {}, { opponentId: string; difficulty?: "easy" | "medium" | "hard" }>,
  res: Response
): Promise<void> => {
  try {
    const { opponentId, difficulty = "medium" } = req.body;
    const challengerId = req.user!.id;

    if (challengerId === opponentId) {
      res.status(400).json({
        success: false,
        message: "You cannot challenge yourself",
      });
      return;
    }

    // ❗ block multiple active/pending duels
    const existing = await Duel.findOne({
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

    const opponent = await User.findById(opponentId);
    if (!opponent) {
      res.status(404).json({ success: false, message: "Opponent not found" });
      return;
    }

    // Check if opponent has a pending/active duel
    const opponentDuel = await Duel.findOne({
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

    const problem = await generateDuelProblem(difficulty);

    const duel = await Duel.create({
      challenger: challengerId,
      opponent: opponentId,
      status: "pending",
      problem,
    });

    getSocketIO()
      .to(`user-${opponentId}`)
      .emit("duel:challenged", { duelId: duel._id });

    res.status(201).json({ success: true, duel });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

/* ---------------- ACCEPT DUEL ---------------- */
export const acceptDuel = async (
  req: AuthRequest<{ duelId: string }>,
  res: Response
): Promise<void> => {
  try {
    const duel = await Duel.findById(req.params.duelId);

    if (!duel) {
      res.status(404).json({ success: false, message: "Duel not found" });
      return;
    }

    if (duel.opponent.toString() !== req.user!.id) {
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

    getSocketIO()
      .to(`duel-${duel._id}`)
      .emit("duel:started", duel);

    res.json({ success: true, duel });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to accept duel" });
  }
};

/* ---------------- SUBMIT CODE ---------------- */
export const submitDuelCode = async (
  req: AuthRequest<{ duelId: string }, {}, { code: string; language: "java" | "cpp" | "python" }>,
  res: Response
): Promise<void> => {
  try {
    const { duelId } = req.params;
    const { code, language } = req.body;
    const userId = req.user!.id;

    const duel = await Duel.findById(duelId);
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

    const results = await executeCode(
      code,
      language,
      testCases,
      duel.problem.timeLimit
    );

    const passed = results.filter(r => r.passed).length;
    const executionTime = Math.max(...results.map(r => r.executionTime));

    duel.submissions.push({
      userId: new mongoose.Types.ObjectId(userId),
      code,
      language,
      testCasesPassed: passed,
      totalTestCases: testCases.length,
      executionTime,
      submittedAt: new Date(),
    });

    getSocketIO().to(`duel-${duel._id}`).emit("duel:submission", { duelId });

    if (duel.submissions.length === 2) {
      duel.status = "completed";
      duel.endedAt = new Date();

      const [s1, s2] = duel.submissions;

      // Winner logic: more test cases passed, then faster execution time
      if (s1.testCasesPassed > s2.testCasesPassed) {
        duel.winner = s1.userId;
      } else if (s2.testCasesPassed > s1.testCasesPassed) {
        duel.winner = s2.userId;
      } else {
        // Tie on test cases → compare execution time
        if (Math.abs(s1.executionTime - s2.executionTime) < 1) {
          // Execution times are basically equal (within 1ms) → random winner for fairness
          duel.winner = Math.random() < 0.5 ? s1.userId : s2.userId;
          console.log("⚖️ Perfect tie - random winner selected");
        } else {
          // Clear performance difference → faster execution wins
          duel.winner = s1.executionTime < s2.executionTime ? s1.userId : s2.userId;
        }
      }

      getSocketIO()
        .to(`duel-${duel._id}`)
        .emit("duel:completed", { duelId, winner: duel.winner });

      // Update both players' stats and XP
      const challenger = await User.findById(duel.challenger);
      const opponent = await User.findById(duel.opponent);
      const winnerId = duel.winner.toString();

      if (challenger) {
        // Update duel stats
        challenger.totalDuels += 1;
        if (challenger._id.toString() === winnerId) {
          challenger.duelWins += 1;
          rewardUser(challenger, "DUEL_WIN");
        } else {
          challenger.duelLosses += 1;
          rewardUser(challenger, "DUEL_LOSS");
        }
        
        // Unlock opportunities at 3 wins (changed from 5)
        if (challenger.duelWins >= 3 && !challenger.opportunitiesUnlocked) {
          challenger.opportunitiesUnlocked = true;
        }
        
        await challenger.save();
        
        // Check and award badges automatically
        const newBadges = await checkAndAwardBadges(challenger);
        if (newBadges.length > 0) {
          console.log(`🏆 Awarded badges to ${challenger.username}:`, newBadges);
        }
        
        console.log(`✅ Updated challenger ${challenger.username}: ${challenger.duelWins} wins, ${challenger.xp} XP, Level ${challenger.level}`);
      }

      if (opponent) {
        // Update duel stats
        opponent.totalDuels += 1;
        if (opponent._id.toString() === winnerId) {
          opponent.duelWins += 1;
          rewardUser(opponent, "DUEL_WIN");
        } else {
          opponent.duelLosses += 1;
          rewardUser(opponent, "DUEL_LOSS");
        }
        
        // Unlock opportunities at 3 wins (changed from 5)
        if (opponent.duelWins >= 3 && !opponent.opportunitiesUnlocked) {
          opponent.opportunitiesUnlocked = true;
        }
        
        await opponent.save();
        
        // Check and award badges automatically
        const newBadges = await checkAndAwardBadges(opponent);
        if (newBadges.length > 0) {
          console.log(`🏆 Awarded badges to ${opponent.username}:`, newBadges);
        }
        
        console.log(`✅ Updated opponent ${opponent.username}: ${opponent.duelWins} wins, ${opponent.xp} XP, Level ${opponent.level}`);
      }
    }

    await duel.save();
    res.json({ success: true, duel });
  } catch (err) {
    console.error("❌ Submit duel code error:", err);
    res.status(500).json({ success: false, message: "Failed to submit code" });
  }
};

/* ---------------- CANCEL DUEL (CHALLENGER ONLY) ---------------- */
export const cancelDuel = async (
  req: AuthRequest<{ duelId: string }>,
  res: Response
): Promise<void> => {
  try {
    const duel = await Duel.findById(req.params.duelId);

    if (!duel) {
      res.status(404).json({ success: false, message: "Duel not found" });
      return;
    }

    if (duel.challenger.toString() !== req.user!.id) {
      res.status(403).json({ success: false, message: "Only the challenger can cancel this duel" });
      return;
    }

    if (duel.status !== "pending") {
      res.status(400).json({ success: false, message: "You can only cancel pending duels" });
      return;
    }

    duel.status = "cancelled";
    await duel.save();

    getSocketIO()
      .to(`user-${duel.opponent}`)
      .emit("duel:cancelled", { duelId: duel._id });

    res.json({ success: true, message: "Duel cancelled" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to cancel duel" });
  }
};

/* ---------------- DECLINE DUEL (OPPONENT ONLY) ---------------- */
export const declineDuel = async (
  req: AuthRequest<{ duelId: string }>,
  res: Response
): Promise<void> => {
  try {
    const duel = await Duel.findById(req.params.duelId);

    if (!duel) {
      res.status(404).json({ success: false, message: "Duel not found" });
      return;
    }

    if (duel.opponent.toString() !== req.user!.id) {
      res.status(403).json({ success: false, message: "Only the opponent can decline this duel" });
      return;
    }

    if (duel.status !== "pending") {
      res.status(400).json({ success: false, message: "This duel has already started or ended" });
      return;
    }

    duel.status = "cancelled";
    await duel.save();

    getSocketIO()
      .to(`user-${duel.challenger}`)
      .emit("duel:declined", { duelId: duel._id });

    res.json({ success: true, message: "Duel declined" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to decline duel" });
  }
};

/* ---------------- GET DUEL BY ID ---------------- */
export const getDuel = async (
  req: AuthRequest<{ duelId: string }>,
  res: Response
): Promise<void> => {
  try {
    const duel = await Duel.findById(req.params.duelId)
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
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to fetch duel" });
  }
};

/* ---------------- GET MY DUELS ---------------- */
export const getMyDuels = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user!.id;

    const duels = await Duel.find({
      $or: [{ challenger: userId }, { opponent: userId }],
    })
      .populate("challenger", "username name avatar")
      .populate("opponent", "username name avatar")
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ success: true, duels });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to fetch duels" });
  }
};
