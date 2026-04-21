"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/hooks/useAuth";
import { getActiveTenantId, setActiveTenantId, adminApi } from "@/lib/api/client";
import { useTenantFeatures, ALL_FEATURES } from "@/lib/hooks/useTenantFeatures";
import { LogOut, User, Check, Moon, Sun, LayoutDashboard, CreditCard } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useTheme } from "@/lib/hooks/useTheme";
import clsx from "clsx";
import type { TenantDto } from "@/lib/types";

export function Navbar() {
  const pathname = usePathname();
  const { user, logout, updateAvatar } = useAuth();
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [avatarLoading, setAvatarLoading] = useState(false);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarLoading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        await updateAvatar(reader.result as string);
      } finally {
        setAvatarLoading(false);
        e.target.value = "";
      }
    };
    reader.readAsDataURL(file);
  };
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [allTenants, setAllTenants] = useState<TenantDto[]>([]);

  // Super admins have no user.tenants, so fetch all tenants for their switcher
  useEffect(() => {
    if (user?.isSuperAdmin) {
      adminApi.getAllTenants().then(setAllTenants).catch(() => {});
    }
  }, [user?.isSuperAdmin]);

  const activeTenantId = getActiveTenantId();
  const userRole = user?.isSuperAdmin
    ? "Owner"
    : user?.tenants.find((t) => t.tenantId.toLowerCase() === activeTenantId.toLowerCase())?.role;

  const { enabledFeatures } = useTenantFeatures();

  const NAV_ITEMS = ALL_FEATURES.filter((f) => enabledFeatures.includes(f.key));

  const handleSwitchTenant = (tenantId: string) => {
    setActiveTenantId(tenantId);
    setMenuOpen(false);
    window.location.href = "/schedule";
  };

  // Tenants to show in the switcher
  const switcherTenants = user?.isSuperAdmin
    ? allTenants.map((t) => ({ tenantId: t.id, tenantName: t.name, role: "Super Admin" }))
    : (user?.tenants ?? []);

  const activeTenantName = user?.isSuperAdmin
    ? allTenants.find((t) => t.id.toLowerCase() === activeTenantId.toLowerCase())?.name
    : user?.tenants.find((t) => t.tenantId.toLowerCase() === activeTenantId.toLowerCase())?.tenantName;


  useEffect(() => {
    document.title = activeTenantName ? `${activeTenantName} Dashboard` : "Dashboard";
  }, [activeTenantName]);

  return (
    <nav className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-6">

        {/* Business name */}
        <Link href="/schedule" className="flex-shrink-0">
          <span className="font-serif font-bold text-lg tracking-wide text-gray-900">
            {activeTenantName || process.env.NEXT_PUBLIC_SITE_NAME || "Dashboard"}
          </span>
        </Link>

        {/* Nav pills */}
        <div className="flex-1 flex justify-center">
          <div className="flex items-center bg-gray-100 dark:bg-gray-700 rounded-full p-1 gap-0.5">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  "px-5 py-1.5 rounded-full text-sm font-medium transition-all duration-150",
                  pathname.startsWith(item.href)
                    ? "bg-brand-red text-white shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                )}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        {/* User avatar + dropdown */}
        <div className="relative flex-shrink-0">
          {/* Click-away backdrop */}
          {menuOpen && (
            <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
          )}

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors overflow-hidden"
          >
            {user?.avatarUrl
              ? <img src={user.avatarUrl} alt="avatar" className="w-full h-full object-cover" />
              : <User className="w-5 h-5 text-gray-600" />
            }
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-12 w-64 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 py-1 z-50">
              {/* User info */}
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-sm font-semibold text-gray-900">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">{user?.email}</p>
                {user?.isSuperAdmin && (
                  <span className="inline-block mt-1.5 text-[10px] font-semibold tracking-wider uppercase bg-brand-red/10 text-brand-red px-2 py-0.5 rounded-full">
                    Super Admin
                  </span>
                )}
              </div>

              {/* Tenant switcher */}
              {switcherTenants.length > 0 && (
                <div className="py-1 border-b border-gray-100">
                  <p className="px-4 pt-1.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                    Switch Dashboard
                  </p>
                  {switcherTenants.map((t) => {
                    const isActive = t.tenantId.toLowerCase() === activeTenantId.toLowerCase();
                    return (
                      <button
                        key={t.tenantId}
                        onClick={() => handleSwitchTenant(t.tenantId)}
                        className="flex items-center justify-between w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      >
                        <div className="text-left">
                          <p className={clsx("font-medium", isActive && "text-brand-red")}>
                            {t.tenantName}
                          </p>
                          <p className="text-xs text-gray-400">{t.role}</p>
                        </div>
                        {isActive && <Check className="w-4 h-4 text-brand-red flex-shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Admin Dashboard */}
              {user?.isSuperAdmin && (
                <Link
                  href="/admin"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <LayoutDashboard className="w-4 h-4" /> Admin Dashboard
                </Link>
              )}

              {/* Payments — owners only */}
              {!user?.isSuperAdmin && userRole === "Owner" && (
                <Link
                  href="/payments"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <CreditCard className="w-4 h-4" /> Payments
                </Link>
              )}

              {/* Change Avatar */}
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />
              <button
                onClick={() => avatarInputRef.current?.click()}
                disabled={avatarLoading}
                className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                <User className="w-4 h-4" />
                {avatarLoading ? "Uploading…" : "Change Avatar"}
              </button>

              {/* Dark mode toggle */}
              <button
                onClick={toggleTheme}
                className="flex items-center justify-between w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
              >
                <span className="flex items-center gap-2">
                  {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  {theme === "dark" ? "Light Mode" : "Dark Mode"}
                </span>
                <div className={`w-8 h-4 rounded-full transition-colors duration-200 ${theme === "dark" ? "bg-brand-red" : "bg-gray-300"}`}>
                  <div className={`w-3 h-3 bg-white rounded-full mt-0.5 transition-transform duration-200 ${theme === "dark" ? "translate-x-4" : "translate-x-0.5"}`} />
                </div>
              </button>

              {/* Sign out */}
              <button
                onClick={() => { setMenuOpen(false); logout(); }}
                className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
              >
                <LogOut className="w-4 h-4" /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
