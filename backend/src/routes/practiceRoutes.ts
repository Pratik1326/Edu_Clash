import express from "express";
import { protect } from "../middleware/auth";
import {
  getProblems,
  getProblem,
  submitSolution,
  getHints,
  getSolution,
} from "../controllers/practiceController";

const router = express.Router();

// All routes require authentication
router.use(protect);

// Get all practice problems (with filters)
router.get("/", getProblems);

// Get single problem
router.get("/:problemId", getProblem);

// Submit solution
router.post("/:problemId/submit", submitSolution);

// Get hints
router.get("/:problemId/hints", getHints);

// Get solution (only if solved)
router.get("/:problemId/solution", getSolution);

export default router;
