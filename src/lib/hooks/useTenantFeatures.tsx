"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { settingsApi, getActiveTenantId } from "@/lib/api/client";
import { useAuth } from "./useAuth";

export const ALL_FEATURES = [
  { key: "Schedule",      href: "/schedule",      label: "Schedule" },
  { key: "Notifications", href: "/notifications", label: "Notifications" },
  { key: "Blogs",         href: "/blogs",         label: "Blogs" },
] as const;

export type FeatureKey = typeof ALL_FEATURES[number]["key"];

interface TenantFeaturesContextType {
  enabledFeatures: FeatureKey[];
  isLoading: boolean;
  refetch: () => void;
}

const TenantFeaturesContext = createContext<TenantFeaturesContextType>({
  enabledFeatures: ALL_FEATURES.map((f) => f.key),
  isLoading: true,
  refetch: () => {},
});

export function TenantFeaturesProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [enabledFeatures, setEnabledFeatures] = useState<FeatureKey[]>(
    ALL_FEATURES.map((f) => f.key)
  );
  const [isLoading, setIsLoading] = useState(true);
  const [tick, setTick] = useState(0);

  const refetch = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    if (!isAuthenticated) return;
    setIsLoading(true);
    settingsApi
      .getSettings()
      .then((s) => {
        const raw = s.navItems;
        if (raw !== undefined) {
          // navItems is explicitly set — "" means all disabled, "A,B" means those features
          const keys = raw.split(",").map((v) => v.trim()).filter(Boolean) as FeatureKey[];
          setEnabledFeatures(keys.filter((k) => ALL_FEATURES.some((f) => f.key === k)));
        } else {
          // navItems key not in DB yet — default to all features
          setEnabledFeatures(ALL_FEATURES.map((f) => f.key));
        }
      })
      .catch(() => setEnabledFeatures(ALL_FEATURES.map((f) => f.key)))
      .finally(() => setIsLoading(false));
  }, [isAuthenticated, tick, getActiveTenantId()]);

  return (
    <TenantFeaturesContext.Provider value={{ enabledFeatures, isLoading, refetch }}>
      {children}
    </TenantFeaturesContext.Provider>
  );
}

export function useTenantFeatures() {
  return useContext(TenantFeaturesContext);
}
