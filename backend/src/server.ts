import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";
import http from "http";

import connectDB from "./utils/database";
import { errorHandler, notFound } from "./middleware/errorHandler";
import { initSocket } from "./socket";

// Routes
import authRoutes from "./routes/authRoutes";
import duelRoutes from "./routes/duelRoutes";
import postRoutes from "./routes/postRoutes";
import leaderboardRoutes from "./routes/leaderboardRoutes";
import opportunityRoutes from "./routes/opportunityRoutes";
import userRoutes from "./routes/userRoutes";
import practiceRoutes from "./routes/practiceRoutes";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.io (ONLY ONE PLACE)
export const io = initSocket(server);

// Connect to MongoDB
connectDB();

// Middleware
app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/duels", duelRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/opportunities", opportunityRoutes);
app.use("/api/users", userRoutes);
app.use("/api/practice", practiceRoutes);

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ success: true, message: "EduClash API is running" });
});

// Error handling
app.use(notFound);
app.use(errorHandler);

// Start server
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Socket.io server ready`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || "development"}`);
});
