"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.io = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const dotenv_1 = __importDefault(require("dotenv"));
const http_1 = __importDefault(require("http"));
const database_1 = __importDefault(require("./utils/database"));
const errorHandler_1 = require("./middleware/errorHandler");
const socket_1 = require("./socket");
// Routes
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const duelRoutes_1 = __importDefault(require("./routes/duelRoutes"));
const postRoutes_1 = __importDefault(require("./routes/postRoutes"));
const leaderboardRoutes_1 = __importDefault(require("./routes/leaderboardRoutes"));
const opportunityRoutes_1 = __importDefault(require("./routes/opportunityRoutes"));
const userRoutes_1 = __importDefault(require("./routes/userRoutes"));
// Load environment variables
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Create HTTP server
const server = http_1.default.createServer(app);
// Initialize Socket.io (ONLY ONE PLACE)
exports.io = (0, socket_1.initSocket)(server);
// Connect to MongoDB
(0, database_1.default)();
// Middleware
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
}));
app.use((0, morgan_1.default)("dev"));
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// Routes
app.use("/api/auth", authRoutes_1.default);
app.use("/api/duels", duelRoutes_1.default);
app.use("/api/posts", postRoutes_1.default);
app.use("/api/leaderboard", leaderboardRoutes_1.default);
app.use("/api/opportunities", opportunityRoutes_1.default);
app.use("/api/users", userRoutes_1.default);
// Health check
app.get("/api/health", (_req, res) => {
    res.json({ success: true, message: "EduClash API is running" });
});
// Error handling
app.use(errorHandler_1.notFound);
app.use(errorHandler_1.errorHandler);
// Start server
server.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📡 Socket.io server ready`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || "development"}`);
});
