"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import Cookies from "js-cookie";
import { authApi, setActiveTenantId, getActiveTenantId } from "@/lib/api/client";
import type { UserDto, LoginRequest } from "@/lib/types";
import { useRouter } from "next/navigation";

const AVATAR_KEY = "userAvatarUrl";

// avatarUrl is kept in localStorage (no size limit) — never in the cookie
function saveUserCookie(user: UserDto) {
  const { avatarUrl: _ignored, ...slim } = user;
  Cookies.set("user", JSON.stringify(slim), { expires: 1, sameSite: "strict" });
  void _ignored;
}

function saveAvatar(url: string | null | undefined) {
  if (url) localStorage.setItem(AVATAR_KEY, url);
  else localStorage.removeItem(AVATAR_KEY);
}

interface AuthContextType {
  user: UserDto | null;
  isLoading: boolean;
  login: (data: LoginRequest) => Promise<void>;
  logout: () => void;
  updateAvatar: (avatarUrl: string | null) => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const stored = Cookies.get("user");
    if (stored) {
      try {
        const parsed: UserDto = JSON.parse(stored);
        const avatarUrl = localStorage.getItem(AVATAR_KEY);
        setUser({ ...parsed, avatarUrl: avatarUrl ?? parsed.avatarUrl ?? null });
      } catch {}
    }
    setIsLoading(false);
  }, []);

  const login = async (data: LoginRequest) => {
    const res = await authApi.login(data);
    Cookies.set("accessToken", res.accessToken, { expires: 1, sameSite: "strict" });
    Cookies.set("refreshToken", res.refreshToken, { expires: 30, sameSite: "strict" });
    saveUserCookie(res.user);
    saveAvatar(res.user.avatarUrl);
    const current = getActiveTenantId().toLowerCase();
    const hasMatch = res.user.tenants.some((t) => t.tenantId.toLowerCase() === current);
    if (!hasMatch && res.user.tenants.length > 0) {
      setActiveTenantId(res.user.tenants[0].tenantId);
    }
    setUser(res.user);
  };

  const updateAvatar = async (avatarUrl: string | null) => {
    await authApi.updateAvatar(avatarUrl);
    saveAvatar(avatarUrl);
    if (user) setUser({ ...user, avatarUrl });
  };

  const logout = () => {
    Cookies.remove("accessToken");
    Cookies.remove("refreshToken");
    Cookies.remove("user");
    Cookies.remove("activeTenantId");
    localStorage.removeItem(AVATAR_KEY);
    setUser(null);
    router.push("/login");
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, updateAvatar, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
