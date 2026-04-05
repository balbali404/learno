"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { authApi, httpClient, type User, type UserRole, type LoginRequest } from '@/lib/api';

// Mock user for development/demo when API is unavailable
const MOCK_TEACHER_USER: User = {
  id: 'mock-teacher-1',
  fullName: 'Ahmed Teacher',
  email: 'ahmed@learno.edu',
  role: 'TEACHER' as UserRole,
  avatarUrl: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: { fullName: string; email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check authentication status on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = httpClient.getAccessToken();
        if (!token) {
          // No token - check if we should use mock user for demo
          const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
          if (pathname.startsWith('/teacher')) {
            console.warn('No auth token, using mock teacher for demo');
            setUser(MOCK_TEACHER_USER);
          }
          setIsLoading(false);
          return;
        }

        const { user } = await authApi.getMe();
        setUser(user);
      } catch (error) {
        // Token might be expired, try to refresh
        try {
          await authApi.refreshToken();
          const { user } = await authApi.getMe();
          setUser(user);
        } catch {
          // Failed to refresh - use mock user for teacher dashboard demo
          const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
          if (pathname.startsWith('/teacher')) {
            console.warn('Auth failed, using mock teacher for demo');
            setUser(MOCK_TEACHER_USER);
          } else {
            httpClient.setAccessToken(null);
          }
        }
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = useCallback(async (data: LoginRequest) => {
    const response = await authApi.login(data);
    setUser(response.user);
  }, []);

  const register = useCallback(async (data: { fullName: string; email: string; password: string }) => {
    const response = await authApi.register(data);
    setUser(response.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore logout errors
    } finally {
      setUser(null);
      httpClient.setAccessToken(null);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const { user } = await authApi.getMe();
      setUser(user);
    } catch {
      // If refresh fails, user might need to re-login
      setUser(null);
    }
  }, []);

  const value = useMemo(() => ({
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    refreshUser,
  }), [user, isLoading, login, register, logout, refreshUser]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Helper hook to check if user has specific role
export function useRequireRole(allowedRoles: UserRole[]) {
  const { user, isLoading, isAuthenticated } = useAuth();

  const hasRequiredRole = user && allowedRoles.includes(user.role);

  return {
    isLoading,
    isAuthenticated,
    hasRequiredRole,
    user,
    role: user?.role,
  };
}

// Helper hook to get role-specific redirect path
export function useRoleRedirect() {
  const { user } = useAuth();

  const getRedirectPath = useCallback(() => {
    if (!user) return '/login';

    switch (user.role) {
      case 'SCHOOL_ADMIN':
        return '/admin';
      case 'TEACHER':
        return '/teacher';
      case 'STUDENT':
        return '/student';
      case 'GUARDIAN':
        return '/guardian';
      default:
        return '/login';
    }
  }, [user]);

  return { getRedirectPath, role: user?.role };
}
