"use client";

import {
  createContext,
  startTransition,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { AuthUser } from "@/lib/types";
import { apiFetch, getStoredToken, setStoredToken } from "@/lib/api";

type AuthContextValue = {
  token: string | null;
  user: AuthUser | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  registerMerchant: (payload: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    business_name: string;
  }) => Promise<void>;
  refreshMe: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);

  const refreshMe = useCallback(async (activeToken?: string | null) => {
    const t = activeToken ?? getStoredToken();
    if (!t) {
      setUser(null);
      return;
    }
    const me = await apiFetch<AuthUser>("/auth/me", { token: t });
    setUser(me);
  }, []);

  useEffect(() => {
    const t = getStoredToken();
    startTransition(() => setToken(t));
    const id = window.setTimeout(() => {
      if (t) {
        void refreshMe(t)
          .catch(() => {
            setStoredToken(null);
            startTransition(() => {
              setToken(null);
              setUser(null);
            });
          })
          .finally(() => startTransition(() => setReady(true)));
      } else {
        startTransition(() => setReady(true));
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, [refreshMe]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await apiFetch<{ token: string; user: AuthUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setStoredToken(res.token);
    setToken(res.token);
    setUser(res.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiFetch("/auth/logout", { method: "POST", token });
    } catch {
      /* ignore */
    }
    setStoredToken(null);
    setToken(null);
    setUser(null);
  }, [token]);

  const registerMerchant = useCallback(
    async (payload: {
      name: string;
      email: string;
      password: string;
      password_confirmation: string;
      business_name: string;
    }) => {
      const res = await apiFetch<{ token: string; user: AuthUser }>("/auth/register/merchant", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setStoredToken(res.token);
      setToken(res.token);
      setUser(res.user);
    },
    [],
  );

  const value = useMemo(
    () => ({
      token,
      user,
      ready,
      login,
      logout,
      registerMerchant,
      refreshMe: () => refreshMe(),
    }),
    [token, user, ready, login, logout, registerMerchant, refreshMe],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth doit être utilisé sous AuthProvider");
  return ctx;
}
