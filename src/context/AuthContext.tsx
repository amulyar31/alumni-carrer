import React, { createContext, useContext, useState, useCallback } from 'react';
import { apiRequest, setAuthToken } from '../lib/api';
import type { AuthUser, StudentProfile, AlumniProfile } from '../types';

interface AuthContextValue {
  user: AuthUser | null;
  profile: StudentProfile | AlumniProfile | null;
  unreadNotifications: number;
  setSession: (token: string, user: AuthUser, profile?: StudentProfile | AlumniProfile | null) => void;
  refreshMe: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  profile: null,
  unreadNotifications: 0,
  setSession: () => {},
  refreshMe: async () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<StudentProfile | AlumniProfile | null>(null);
  const [unreadNotifications, setUnreadNotifications] = useState<number>(0);

  const refreshMe = useCallback(async () => {
    try {
      const data = await apiRequest<{
        user: AuthUser;
        profile: StudentProfile | AlumniProfile | null;
        unreadNotifications: number;
      }>('/api/auth/me');
      setUser(data.user);
      setProfile(data.profile);
      setUnreadNotifications(data.unreadNotifications ?? 0);
    } catch {
      // Keep current state if unauthenticated
    }
  }, []);

  const setSession = useCallback(
    (token: string, nextUser: AuthUser, nextProfile: StudentProfile | AlumniProfile | null = null) => {
      setAuthToken(token);
      setUser(nextUser);
      setProfile(nextProfile);
      void refreshMe();
    },
    [refreshMe]
  );

  const logout = useCallback(() => {
    setAuthToken(null);
    setUser(null);
    setProfile(null);
    setUnreadNotifications(0);
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, unreadNotifications, setSession, refreshMe, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
