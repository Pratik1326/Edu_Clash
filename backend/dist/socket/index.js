"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initSocket = void 0;
const socket_io_1 = require("socket.io");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const initSocket = (server) => {
    const io = new socket_io_1.Server(server, {
        cors: {
            origin: process.env.FRONTEND_URL || "http://localhost:3000",
            credentials: true,
        },
    });
    // 🔐 Socket authentication (JWT)
    io.use((socket, next) => {
        try {
            const token = socket.handshake.auth?.token ||
                socket.handshake.headers?.authorization?.split(" ")[1];
            if (!token) {
                return next(new Error("Unauthorized"));
            }
            const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || "fallback-secret");
            // ✅ attach user to socket
            socket.data.userId = decoded.userId;
            socket.data.username = decoded.username;
            next();
        }
        catch {
            next(new Error("Unauthorized"));
        }
    });
    io.on("connection", (socket) => {
        const userId = socket.data.userId;
        console.log("🟢 Socket connected:", socket.id, "User:", userId);
        // 🔔 personal room (notifications, duel requests)
        socket.on("join-user", () => {
            socket.join(`user-${userId}`);
            console.log(`👤 Joined room user-${userId}`);
        });
        // ⚔️ duel room
        socket.on("join-duel", (duelId) => {
            socket.join(`duel-${duelId}`);
            console.log(`⚔️ Joined duel-${duelId}`);
        });
        socket.on("leave-duel", (duelId) => {
            socket.leave(`duel-${duelId}`);
            console.log(`🚪 Left duel-${duelId}`);
        });
        socket.on("disconnect", () => {
            console.log("🔴 Socket disconnected:", socket.id, "User:", userId);
        });
    });
    return io;
};
exports.initSocket = initSocket;
