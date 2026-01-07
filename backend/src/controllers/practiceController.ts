import { Response } from "express";
import PracticeProblem from "../models/PracticeProblem";
import User from "../models/User";
import { AuthRequest } from "../types/auth";
import { executeCode } from "../utils/codeExecutor";
import { checkAndAwardBadges } from "../utils/badgeSystem";

/* ---------------- GET ALL PROBLEMS ---------------- */
export const getProblems = async (
  req: AuthRequest<{}, {}, {}, { difficulty?: string; category?: string; limit?: string }>,
  res: Response
): Promise<void> => {
  try {
    const { difficulty, category, limit } = req.query;
    const query: any = {};

    if (difficulty) query.difficulty = difficulty;
    if (category) query.category = category;

    const problems = await PracticeProblem.find(query)
      .select("-hiddenTestCases -solution")
      .limit(Number(limit) || 50)
      .sort({ difficulty: 1, createdAt: -1 });

    const userId = req.user?.id;
    const problemsWithStatus = problems.map((p) => ({
      ...p.toObject(),
      solved: userId ? p.solvedBy.some((id) => id.toString() === userId) : false,
    }));

    res.json(problemsWithStatus);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

/* ---------------- GET SINGLE PROBLEM ---------------- */
export const getProblem = async (
  req: AuthRequest<{ problemId: string }>,
  res: Response
): Promise<void> => {
  try {
    const problem = await PracticeProblem.findById(req.params.problemId).select(
      "-hiddenTestCases -solution"
    );

    if (!problem) {
      res.status(404).json({ success: false, message: "Problem not found" });
      return;
    }

    const userId = req.user?.id;
    const solved = userId
      ? problem.solvedBy.some((id) => id.toString() === userId)
      : false;

    res.json({
      success: true,
      problem: {
        ...problem.toObject(),
        solved,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

/* ---------------- SUBMIT SOLUTION ---------------- */
export const submitSolution = async (
  req: AuthRequest<
    { problemId: string },
    {},
    { code: string; language: "java" | "cpp" | "python" }
  >,
  res: Response
): Promise<void> => {
  try {
    const { problemId } = req.params;
    const { code, language } = req.body;
    const userId = req.user!.id;

    const problem = await PracticeProblem.findById(problemId);
    if (!problem) {
      res.status(404).json({ success: false, message: "Problem not found" });
      return;
    }

    // Run code against all test cases
    const testCases = [
      ...problem.sampleTestCases,
      ...problem.hiddenTestCases,
    ];

    const results = await executeCode(
      code,
      language,
      testCases,
      problem.timeLimit
    );

    const passed = results.filter((r) => r.passed).length;
    const total = results.length;
    const allPassed = passed === total;

    // Update user stats if solved for the first time
    if (allPassed && !problem.solvedBy.includes(userId as any)) {
      problem.solvedBy.push(userId as any);
      await problem.save();

      const user = await User.findById(userId);
      if (user) {
        user.problemSolved += 1;
        user.xp += 10; // Earn 10 XP for solving practice problem
        
        // Level up logic
        while (user.xp >= 100) {
          user.xp -= 100;
          user.level += 1;
        }
        
        await user.save();
        
        // Check and award badges automatically
        const newBadges = await checkAndAwardBadges(user);
        if (newBadges.length > 0) {
          console.log(`🏆 Awarded badges to ${user.username}:`, newBadges);
        }
      }
    }

    res.json({
      success: true,
      results: {
        passed,
        total,
        allPassed,
        testResults: results.map((r, idx) => ({
          testCase: idx + 1,
          passed: r.passed,
          input: testCases[idx].input,
          expected: testCases[idx].output,
          actual: r.actualOutput,
          error: r.error,
          executionTime: r.executionTime,
        })),
      },
    });
  } catch (err) {
    console.error("❌ Submit solution error:", err);
    res.status(500).json({ success: false, message: "Failed to submit solution" });
  }
};

/* ---------------- GET PROBLEM HINTS ---------------- */
export const getHints = async (
  req: AuthRequest<{ problemId: string }>,
  res: Response
): Promise<void> => {
  try {
    const problem = await PracticeProblem.findById(req.params.problemId).select("hints");

    if (!problem) {
      res.status(404).json({ success: false, message: "Problem not found" });
      return;
    }

    res.json({ success: true, hints: problem.hints || [] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

/* ---------------- GET PROBLEM SOLUTION ---------------- */
export const getSolution = async (
  req: AuthRequest<{ problemId: string }>,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user!.id;
    const problem = await PracticeProblem.findById(req.params.problemId).select("solution solvedBy");

    if (!problem) {
      res.status(404).json({ success: false, message: "Problem not found" });
      return;
    }

    // Only allow viewing solution if user has solved it
    const hasSolved = problem.solvedBy.some((id) => id.toString() === userId);
    if (!hasSolved) {
      res.status(403).json({
        success: false,
        message: "You must solve the problem first to view the solution",
      });
      return;
    }

    res.json({ success: true, solution: problem.solution });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
