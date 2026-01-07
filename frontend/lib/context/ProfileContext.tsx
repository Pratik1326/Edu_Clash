'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react';
import api from '@/lib/api';
import { useAuth } from '@/lib/context/AuthContext';

/* ---------- TYPES ---------- */

export interface ProfileStats {
  xp: number;
  level: number;
  rank: 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond';
  streak: number;
}

interface ProfileContextType {
  profile: ProfileStats | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
}

/* ---------- CONTEXT ---------- */

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

/* ---------- PROVIDER ---------- */

export const ProfileProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, loading: authLoading } = useAuth();
  const [profile, setProfile] = useState<ProfileStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchProfile = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);

      // ✅ Use correct auth route
      const res = await api.get('/auth/me');

      // ✅ Map response to profile stats
      if (res.data && res.data.user) {
        setProfile({
          xp: res.data.user.xp || 0,
          level: res.data.user.level || 1,
          rank: res.data.user.rank || 'Bronze',
          streak: res.data.user.learningStreak || 0,
        });
      }
    } catch (err) {
      console.error('Failed to fetch profile:', err);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, [user]);

  /* ---------- FETCH AFTER AUTH ---------- */
  useEffect(() => {
    if (authLoading) return;

    if (user) {
      fetchProfile();
    } else {
      setProfile(null);
      setLoading(false);
    }
  }, [user, authLoading, fetchProfile]);

  return (
    <ProfileContext.Provider
      value={{
        profile,
        loading,
        refreshProfile: fetchProfile,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
};

/* ---------- HOOK ---------- */

export const useProfile = () => {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error('useProfile must be used within ProfileProvider');
  }
  return context;
};
