"use client";

import { useState, useEffect, useRef } from "react";
import Script from "next/script";
import { useAuth } from "@/lib/hooks/useAuth";
import { authApi } from "@/lib/api/client";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import type { UserDto } from "@/lib/types";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: object) => void;
          renderButton: (el: HTMLElement, config: object) => void;
        };
      };
    };
  }
}

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const googleButtonRef = useRef<HTMLDivElement>(null);

  const handleAuthResponse = (
    res: Awaited<ReturnType<typeof authApi.googleLogin>>,
  ) => {
    Cookies.set("accessToken", res.accessToken, {
      expires: 1,
      sameSite: "strict",
    });
    Cookies.set("refreshToken", res.refreshToken, {
      expires: 30,
      sameSite: "strict",
    });
    // Store avatarUrl in localStorage (no size limit) — keep cookie small
    const { avatarUrl, ...slim } = res.user as UserDto;
    if (avatarUrl) localStorage.setItem("userAvatarUrl", avatarUrl);
    Cookies.set("user", JSON.stringify(slim), {
      expires: 1,
      sameSite: "strict",
    });
    const firstTenant = (res.user as UserDto).tenants?.[0];
    if (firstTenant)
      Cookies.set("activeTenantId", firstTenant.tenantId, {
        sameSite: "strict",
      });
    window.location.href = "/schedule";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login({ email, password });
      router.push("/schedule");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleResponse = async (response: { credential: string }) => {
    setError("");
    setLoading(true);
    try {
      const res = await authApi.googleLogin(response.credential);
      handleAuthResponse(res);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Google sign-in failed");
    } finally {
      setLoading(false);
    }
  };

  const initGoogle = () => {
    if (!window.google || !googleButtonRef.current) return;
    window.google.accounts.id.initialize({
      client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
      callback: handleGoogleResponse,
    });
    window.google.accounts.id.renderButton(googleButtonRef.current, {
      theme: "outline",
      size: "large",
      width: googleButtonRef.current.offsetWidth || 400,
      text: "signin_with",
      shape: "pill",
    });
  };

  useEffect(() => {
    if (window.google) initGoogle();
  });

  return (
    <>
      <Script
        src="https://accounts.google.com/gsi/client"
        onLoad={initGoogle}
        strategy="afterInteractive"
      />

      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-block">
              <div className="font-serif font-bold text-3xl text-gray-900">
                Demaray
              </div>
              <div className="text-xs tracking-[0.25em] uppercase text-gray-500 border-t border-b border-gray-400 py-0.5 mt-0.5">
                Sites
              </div>
            </div>
            <p className="mt-4 text-gray-500 text-sm">
              Sign in to your dashboard
            </p>
          </div>

          <div className="card p-8 space-y-5">
            {/* Email/password form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Email</label>
                <input
                  type="email"
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  autoFocus
                />
              </div>

              <div>
                <label className="label">Password</label>
                <input
                  type="password"
                  className="input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>

              {error && (
                <p className="text-sm text-brand-red bg-brand-red-light px-3 py-2 rounded-lg">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full text-center"
              >
                {loading ? "Signing in…" : "Sign in"}
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-xs text-gray-400 font-medium">or</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>

            {/* Google — rendered by GSI SDK */}
            <div
              ref={googleButtonRef}
              className="w-full flex justify-center [&>div]:w-full [&_iframe]:!w-full"
            />
          </div>
        </div>
      </div>
    </>
  );
}
