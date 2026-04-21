"use client";

import { useEffect, useState } from "react";
import { settingsApi, getActiveTenantId } from "@/lib/api/client";
import { Save, RefreshCw } from "lucide-react";
import { useAuth } from "@/lib/hooks/useAuth";

const PRESET_COLORS = [
  { label: "Red",    value: "#c0392b" },
  { label: "Navy",   value: "#1a3a5c" },
  { label: "Forest", value: "#2d6a4f" },
  { label: "Slate",  value: "#334155" },
  { label: "Purple", value: "#6d28d9" },
  { label: "Amber",  value: "#b45309" },
];

export default function CustomizePage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    settingsApi.getSettings()
      .then(setSettings)
      .catch(() => setError("Failed to load settings"))
      .finally(() => setLoading(false));
  }, []);

  const set = (key: string, value: string) =>
    setSettings((prev) => ({ ...prev, [key]: value }));

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      await settingsApi.bulkUpdate(settings);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const { user } = useAuth();
  const role = user?.isSuperAdmin
    ? "Owner"
    : user?.tenants.find((t) => t.tenantId.toLowerCase() === getActiveTenantId().toLowerCase())?.role;

  if (role === "Viewer" || (!user?.isSuperAdmin && !role)) {
    return (
      <div className="card p-10 text-center text-gray-400 text-sm">
        You don&apos;t have permission to view this page.
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-brand-red border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-2xl font-bold text-brand-red">Customize</h1>
        <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
          {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saved ? "Saved!" : saving ? "Saving…" : "Save Changes"}
        </button>
      </div>

      {error && (
        <p className="text-sm text-brand-red bg-brand-red-light px-3 py-2 rounded-lg">{error}</p>
      )}

      {/* Branding */}
      <div className="card p-6 space-y-5">
        <h2 className="font-semibold text-gray-900">Branding</h2>

        <div>
          <label className="label">Site Name</label>
          <input
            className="input"
            value={settings.siteName || ""}
            onChange={(e) => set("siteName", e.target.value)}
            placeholder="My Business"
          />
        </div>

        <div>
          <label className="label">Logo URL</label>
          <input
            className="input"
            value={settings.logoUrl || ""}
            onChange={(e) => set("logoUrl", e.target.value)}
            placeholder="https://example.com/logo.png"
          />
        </div>

        <div>
          <label className="label">Primary Color</label>
          <div className="flex items-center gap-3 flex-wrap mt-1">
            {PRESET_COLORS.map((c) => (
              <button
                key={c.value}
                onClick={() => set("primaryColor", c.value)}
                title={c.label}
                className="w-8 h-8 rounded-full border-2 transition-all"
                style={{
                  backgroundColor: c.value,
                  borderColor: settings.primaryColor === c.value ? "#111" : "transparent",
                  transform: settings.primaryColor === c.value ? "scale(1.15)" : "scale(1)",
                }}
              />
            ))}
            <input
              type="color"
              value={settings.primaryColor || "#c0392b"}
              onChange={(e) => set("primaryColor", e.target.value)}
              className="w-8 h-8 rounded-full border border-gray-200 cursor-pointer"
              title="Custom color"
            />
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="card p-6 space-y-5">
        <h2 className="font-semibold text-gray-900">Navigation</h2>
        <div>
          <label className="label">Nav Items (comma separated)</label>
          <input
            className="input"
            value={settings.navItems || "Schedule,Customize,Blogs"}
            onChange={(e) => set("navItems", e.target.value)}
            placeholder="Schedule,Customize,Blogs"
          />
          <p className="text-xs text-gray-400 mt-1.5">
            These tabs will appear in the top navigation bar.
          </p>
        </div>
      </div>

      {/* Schedule */}
      <div className="card p-6 space-y-5">
        <h2 className="font-semibold text-gray-900">Schedule Settings</h2>
        <div>
          <label className="label">Default Service</label>
          <input
            className="input"
            value={settings.defaultService || ""}
            onChange={(e) => set("defaultService", e.target.value)}
            placeholder="e.g. Private Fitting"
          />
        </div>
        <div>
          <label className="label">Business Hours Note</label>
          <input
            className="input"
            value={settings.businessHours || ""}
            onChange={(e) => set("businessHours", e.target.value)}
            placeholder="Mon–Sat 10am–6pm"
          />
        </div>
      </div>
    </div>
  );
}
