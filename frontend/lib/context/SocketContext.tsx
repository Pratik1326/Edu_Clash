"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { io, Socket } from "socket.io-client";

type SocketContextType = {
  socket: Socket | null;
  connected: boolean;
  joinUserRoom: (userId: string) => void;
  joinDuelRoom: (duelId: string) => void;
  leaveDuelRoom: (duelId: string) => void;
};

const SocketContext = createContext<SocketContextType>({
  socket: null,
  connected: false,
  joinUserRoom: () => {},
  joinDuelRoom: () => {},
  leaveDuelRoom: () => {},
});

export const SocketProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const socketRef = useRef<Socket | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const socket = io(process.env.NEXT_PUBLIC_BACKEND_URL as string, {
      auth: { token },
      transports: ["websocket", "polling"], // Allow polling fallback
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("🔌 Socket connected:", socket.id);
      setConnected(true);
    });

    socket.on("disconnect", () => {
      console.log("❌ Socket disconnected");
      setConnected(false);
    });

    socket.on("connect_error", (err) => {
      console.error("❌ Socket connection error:", err.message);
      // Don't throw error, just log it - socket will retry automatically
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  /* ---------- HELPERS ---------- */

  const joinUserRoom = (userId: string) => {
    if (!socketRef.current) return;
    socketRef.current.emit("join-user", userId);
    console.log("👤 Joined user room:", userId);
  };

  const joinDuelRoom = (duelId: string) => {
    if (!socketRef.current) return;
    socketRef.current.emit("join-duel", duelId);
    console.log("⚔️ Joined duel room:", duelId);
  };

  const leaveDuelRoom = (duelId: string) => {
    if (!socketRef.current) return;
    socketRef.current.emit("leave-duel", duelId);
    console.log("🚪 Left duel room:", duelId);
  };

  return (
    <SocketContext.Provider
      value={{
        socket: socketRef.current,
        connected,
        joinUserRoom,
        joinDuelRoom,
        leaveDuelRoom,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
