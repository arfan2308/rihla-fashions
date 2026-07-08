"use client";

import { createContext, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  avatar: string | null;
  roleName: string;
}

export interface AuthContextValue {
  user: AuthUser | null;
  accessToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string, redirectTo?: string) => Promise<void>;
  loginWithGoogle: (credential: string, redirectTo?: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

interface LoginApiResponse {
  success: boolean;
  data?: { accessToken: string; user: AuthUser };
  error?: string;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/refresh", { method: "POST" });
      if (res.ok) {
        const data = await res.json() as LoginApiResponse;
        if (data.success && data.data) {
          setUser(data.data.user);
          setAccessToken(data.data.accessToken);
        } else {
          setUser(null);
          setAccessToken(null);
        }
      } else {
        setUser(null);
        setAccessToken(null);
      }
    } catch {
      setUser(null);
      setAccessToken(null);
    }
  }, []);

  // On mount, try to restore session via refresh token cookie
  useEffect(() => {
    refreshAuth().finally(() => setIsLoading(false));
  }, [refreshAuth]);

  // Auto-refresh access token 1 minute before expiry (every 14 minutes)
  useEffect(() => {
    if (!accessToken) return;
    const interval = setInterval(() => {
      refreshAuth().catch(() => null);
    }, 14 * 60 * 1000);
    return () => clearInterval(interval);
  }, [accessToken, refreshAuth]);

  const login = useCallback(
    async (email: string, password: string, redirectTo = "/") => {
      setIsLoading(true);
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json() as LoginApiResponse;

        if (!res.ok || !data.success) {
          throw new Error(data.error ?? "Login failed");
        }

        if (data.data) {
          setUser(data.data.user);
          setAccessToken(data.data.accessToken);
        }
        router.push(redirectTo);
        router.refresh();
      } finally {
        setIsLoading(false);
      }
    },
    [router]
  );

  const loginWithGoogle = useCallback(
    async (credential: string, redirectTo = "/") => {
      setIsLoading(true);
      try {
        const res = await fetch("/api/auth/google", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ credential }),
        });
        const data = await res.json() as LoginApiResponse;

        if (!res.ok || !data.success) {
          throw new Error(data.error ?? "Google authentication failed");
        }

        if (data.data) {
          setUser(data.data.user);
          setAccessToken(data.data.accessToken);
        }
        router.push(redirectTo);
        router.refresh();
      } finally {
        setIsLoading(false);
      }
    },
    [router]
  );

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Ignore errors — clear local state regardless
    }
    setUser(null);
    setAccessToken(null);
    router.push("/login");
    router.refresh();
  }, [router]);

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isLoading,
        isAuthenticated: !!user,
        login,
        loginWithGoogle,
        logout,
        refreshAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
