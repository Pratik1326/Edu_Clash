import { Server } from "socket.io";
import http from "http";
import jwt from "jsonwebtoken";
import { setSocketIO } from "./socketStore";

interface SocketUser {
  userId: string;
  username?: string;
  email?: string;
}

export const initSocket = (server: http.Server): Server => {
  const io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || "http://localhost:3000",
      credentials: true,
    },
  });

  // 🔐 Socket authentication (JWT)
  io.use((socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.split(" ")[1];

      if (!token) {
        return next(new Error("Unauthorized"));
      }

      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || "fallback-secret"
      ) as SocketUser;

      // ✅ attach user to socket
      socket.data.userId = decoded.userId;
      socket.data.username = decoded.username;

      next();
    } catch {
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
    socket.on("join-duel", (duelId: string) => {
      socket.join(`duel-${duelId}`);
      console.log(`⚔️ Joined duel-${duelId}`);
    });

    socket.on("leave-duel", (duelId: string) => {
      socket.leave(`duel-${duelId}`);
      console.log(`🚪 Left duel-${duelId}`);
    });

    socket.on("disconnect", () => {
      console.log("🔴 Socket disconnected:", socket.id, "User:", userId);
    });
  });

  // ✅ Store Socket.io instance in socketStore
  setSocketIO(io);

  return io;
};
