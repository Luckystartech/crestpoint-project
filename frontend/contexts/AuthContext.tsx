'use client';

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import type { User } from '@/types';
import { login as loginApi } from '@/repository/auth';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  canEdit: boolean;   // recruiter or admin
  canDelete: boolean; // admin only
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

function decodeTokenPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  // Restore session from localStorage on mount
  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      const payload = decodeTokenPayload(token);
      if (payload && typeof payload.exp === 'number' && payload.exp * 1000 > Date.now()) {
        setUser({
          id: payload.sub as string,
          email: payload.email as string,
          role: payload.role as User['role'],
          tenant_id: payload.tenant_id as string,
          tenant_name: payload.tenant_name as string,
        });
      } else {
        localStorage.removeItem('access_token');
      }
    }
    setIsLoading(false);
  }, []);

  // Redirect to /login if not authenticated (except on the login page itself)
  useEffect(() => {
    if (!isLoading && !user && pathname !== '/login') {
      router.replace('/login');
    }
  }, [isLoading, user, pathname, router]);

  const login = useCallback(async (email: string, password: string) => {
    const { token, user: loggedInUser } = await loginApi(email, password);
    localStorage.setItem('access_token', token.access_token);
    setUser(loggedInUser);
    router.push('/dashboard');
  }, [router]);

  const logout = useCallback(() => {
    localStorage.removeItem('access_token');
    setUser(null);
    router.push('/login');
  }, [router]);

  const isAuthenticated = !!user;
  const canEdit = user?.role === 'recruiter' || user?.role === 'admin';
  const canDelete = user?.role === 'admin';

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, isLoading, canEdit, canDelete, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
