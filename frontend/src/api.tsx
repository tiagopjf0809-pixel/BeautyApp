/**
 * API client and AuthContext.
 */
import axios, { AxiosInstance } from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState, useCallback } from "react";

const BASE_URL = process.env.EXPO_PUBLIC_BACKEND_URL || "";

export function friendlyAuthError(e: any): string {
  if (!e) return "Something went wrong";
  // Network / tunnel completely unreachable
  if (e.code === "ECONNABORTED" || e.message?.includes("timeout")) return "Request timed out — check your connection";
  if (e.code === "ERR_NETWORK" || e.message === "Network Error") return "Cannot reach server — check your Wi-Fi or restart the app";
  // HTTP errors with a detail field from the backend
  const detail = e?.response?.data?.detail;
  if (detail) return detail;
  // HTTP status fallbacks
  const status = e?.response?.status;
  if (status === 409) return "Email already registered — try signing in";
  if (status === 401) return "Incorrect email or password";
  if (status === 400) return "Check your input and try again";
  if (status === 503) return "Server is temporarily unavailable — please wait a moment";
  if (status >= 500) return "Server error — please try again";
  return e.message || "Something went wrong";
}

export const api: AxiosInstance = axios.create({
  baseURL: `${BASE_URL}/api`,
  timeout: 10000,
  headers: {
    "bypass-tunnel-reminder": "true",
  },
});

const TOKEN_KEY = "lumi_token";
const USER_KEY = "lumi_user";

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers = config.headers || {};
    (config.headers as any).Authorization = `Bearer ${token}`;
  }
  return config;
});

export type LumiUser = {
  id: string;
  email: string;
  full_name?: string;
  style_identity?: string | null;
  style_filter?: string;
  style_description?: string;
};

type AuthCtx = {
  user: LumiUser | null;
  loading: boolean;
  signup: (email: string, password: string, fullName?: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthCtx | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<LumiUser | null>(null);
  const [loading, setLoading] = useState(true);

  const bootstrap = useCallback(async () => {
    try {
      const tok = await AsyncStorage.getItem(TOKEN_KEY);
      if (!tok) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get("/auth/me", { timeout: 6000 });
        setUser(res.data);
      } catch (e: any) {
        const status = e?.response?.status;
        if (status === 401) {
          // Token is genuinely invalid/expired — clear it
          await AsyncStorage.removeItem(TOKEN_KEY);
          await AsyncStorage.removeItem(USER_KEY);
          setUser(null);
        } else {
          // Network error, timeout, tunnel down — keep the token and restore from cache
          const cached = await AsyncStorage.getItem(USER_KEY);
          if (cached) setUser(JSON.parse(cached));
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  const signup = async (email: string, password: string, fullName?: string) => {
    const res = await api.post("/auth/signup", { email, password, full_name: fullName });
    await AsyncStorage.setItem(TOKEN_KEY, res.data.access_token);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(res.data.user));
    setUser(res.data.user);
  };

  const login = async (email: string, password: string) => {
    const res = await api.post("/auth/login", { email, password });
    await AsyncStorage.setItem(TOKEN_KEY, res.data.access_token);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(res.data.user));
    setUser(res.data.user);
  };

  const logout = async () => {
    await AsyncStorage.removeItem(TOKEN_KEY);
    await AsyncStorage.removeItem(USER_KEY);
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const res = await api.get("/auth/me");
      setUser(res.data);
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(res.data));
    } catch {}
  };

  return (
    <AuthContext.Provider value={{ user, loading, signup, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
