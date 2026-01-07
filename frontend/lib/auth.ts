import api from './api';

export interface User {
  id: string;
  username: string;
  email: string;
  name: string;
  bio?: string;
  interests?: string[];
  avatar?: string;
  learningStreak: number;
  duelWins: number;
  duelLosses: number;
  totalDuels: number;
  problemSolved: number;
  leaderboardRank: number;
  badges: string[];
  location?: {
    country?: string;
    state?: string;
    district?: string;
  };
  opportunitiesUnlocked: boolean;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  name: string;
}

export const authService = {
  login: async (data: LoginData) => {
    const response = await api.post('/auth/login', data);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }
    return response.data;
  },

  register: async (data: RegisterData) => {
    const response = await api.post('/auth/register', data);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }
    return response.data;
  },

  getMe: async (): Promise<User> => {
    const response = await api.get('/auth/me');
    return response.data.user;
  },

  logout: () => {
    localStorage.removeItem('token');
    window.location.href = '/login';
  },

  isAuthenticated: (): boolean => {
    return !!localStorage.getItem('token');
  },
};

