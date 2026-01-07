'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, authService } from '../auth';
import { useSocket } from './SocketContext'; // ✅ ADD

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const { joinUserRoom } = useSocket(); // ✅ ADD

  /* ---------- LOAD USER ON REFRESH ---------- */
  useEffect(() => {
    const loadUser = async () => {
      if (authService.isAuthenticated()) {
        try {
          const userData = await authService.getMe();
          setUser(userData);

          // ✅ JOIN USER SOCKET ROOM
          joinUserRoom(userData.id);
        } catch (error) {
          console.error('Failed to load user:', error);
          authService.logout();
        }
      }
      setLoading(false);
    };

    loadUser();
  }, []);

  /* ---------- LOGIN ---------- */
  const login = async (email: string, password: string) => {
    const response = await authService.login({ email, password });
    setUser(response.user);

    // ✅ JOIN USER SOCKET ROOM
    joinUserRoom(response.user.id);
  };

  /* ---------- REGISTER ---------- */
  const register = async (
    username: string,
    email: string,
    password: string,
    name: string
  ) => {
    const response = await authService.register({ username, email, password, name });
    setUser(response.user);

    // ✅ JOIN USER SOCKET ROOM
    joinUserRoom(response.user.id);
  };

  /* ---------- LOGOUT ---------- */
  const logout = () => {
    authService.logout();
    setUser(null);
    // socket auto-disconnects via provider cleanup
  };

  /* ---------- REFRESH USER ---------- */
  const refreshUser = async () => {
    try {
      const userData = await authService.getMe();
      setUser(userData);

      // ✅ ENSURE SOCKET ROOM (multi-tab safe)
      joinUserRoom(userData.id);
    } catch (error) {
      console.error('Failed to refresh user:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
