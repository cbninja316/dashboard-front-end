"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTenantFeatures, ALL_FEATURES, type FeatureKey } from "@/lib/hooks/useTenantFeatures";
import { useAuth } from "@/lib/hooks/useAuth";

export function FeatureGuard({ feature, children }: { feature: FeatureKey; children: React.ReactNode }) {
  const { enabledFeatures, isLoading } = useTenantFeatures();
  const { user } = useAuth();
  const router = useRouter();

  const allowed = enabledFeatures.includes(feature);

  useEffect(() => {
    if (!isLoading && !allowed) {
      const fallback = ALL_FEATURES.find((f) => enabledFeatures.includes(f.key));
      if (fallback) {
        router.replace(fallback.href);
      } else if (user?.isSuperAdmin) {
        // Super admin with no features enabled → go to admin dashboard
        router.replace("/admin");
      } else {
        // Owner with no features enabled → go to payments
        router.replace("/payments");
      }
    }
  }, [isLoading, allowed, enabledFeatures, user?.isSuperAdmin, router]);

  if (isLoading || !allowed) return null;

  return <>{children}</>;
}
