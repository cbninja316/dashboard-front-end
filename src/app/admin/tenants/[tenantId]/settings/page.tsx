"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@/lib/api/client";
import { Save, RefreshCw, X } from "lucide-react";
import { use } from "react";
import { useTenantFeatures } from "@/lib/hooks/useTenantFeatures";

const ALL_FEATURES = [
  { key: "Schedule",      label: "Schedule",      description: "View and manage appointment bookings" },
  { key: "Notifications", label: "Notifications", description: "Post announcements and time-bound notices" },
  { key: "Blogs",         label: "Blogs",         description: "Create and publish blog posts" },
];

export default function TenantSettingsPage({ params }: { params: Promise<{ tenantId: string }> }) {
  const { tenantId } = use(params);
  const { refetch } = useTenantFeatures();
  const [enabled, setEnabled] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi.getTenantSettings(tenantId)
      .then((s) => {
        const raw = s.navItems ?? "Schedule,Customize,Blogs";
        setEnabled(raw.split(",").map((v) => v.trim()).filter(Boolean));
      })
      .catch(() => setError("Failed to load settings"))
      .finally(() => setLoading(false));
  }, [tenantId]);

  const addFeature = (key: string) => {
    if (!enabled.includes(key)) setEnabled((prev) => [...prev, key]);
  };

  const removeFeature = (key: string) => {
    setEnabled((prev) => prev.filter((k) => k !== key));
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      await adminApi.updateTenantSettings(tenantId, { navItems: enabled.join(",") });
      refetch();
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const available = ALL_FEATURES.filter((f) => !enabled.includes(f.key));

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-6 h-6 border-2 border-brand-red border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-serif text-2xl font-bold text-brand-red">Tenant Features</h1>
            <p className="text-sm text-gray-500 mt-0.5">Control which dashboard tabs this tenant can access.</p>
          </div>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
            {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saved ? "Saved!" : saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>

      {error && (
        <p className="text-sm text-brand-red bg-brand-red-light px-3 py-2 rounded-lg">{error}</p>
      )}

      <div className="card p-6 space-y-5">
        <h2 className="font-semibold text-gray-900">Enabled Features</h2>

        {/* Chip list */}
        <div className="flex flex-wrap gap-2 min-h-[2.5rem]">
          {enabled.length === 0 && (
            <p className="text-sm text-gray-400">No features enabled — add one below.</p>
          )}
          {enabled.map((key) => {
            const feature = ALL_FEATURES.find((f) => f.key === key);
            return (
              <span
                key={key}
                className="inline-flex items-center gap-1.5 bg-brand-red text-white text-sm font-medium px-3 py-1 rounded-full"
              >
                {feature?.label ?? key}
                <button
                  onClick={() => removeFeature(key)}
                  className="hover:opacity-70 transition-opacity"
                  aria-label={`Remove ${key}`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            );
          })}
        </div>

        {/* Dropdown to add */}
        {available.length > 0 && (
          <div>
            <label className="label">Add a feature</label>
            <select
              className="input"
              value=""
              onChange={(e) => { if (e.target.value) addFeature(e.target.value); }}
            >
              <option value="">Select a feature to enable…</option>
              {available.map((f) => (
                <option key={f.key} value={f.key}>{f.label} — {f.description}</option>
              ))}
            </select>
          </div>
        )}

        {available.length === 0 && (
          <p className="text-xs text-gray-400">All available features are enabled.</p>
        )}
      </div>
    </div>
  );
}
