import { Server } from "socket.io";

let io: Server | null = null;

export const setSocketIO = (serverIO: Server) => {
  io = serverIO;
};

export const getSocketIO = (): Server => {
  if (!io) {
    throw new Error("Socket.io not initialized");
  }
  return io;
};
