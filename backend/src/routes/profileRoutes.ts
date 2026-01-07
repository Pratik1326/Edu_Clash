import express from "express";
import { getMyProfile } from "../controllers/profileController";
import { protect } from "../middleware/auth";

const router = express.Router();

router.get("/me", protect, getMyProfile);

export default router;
