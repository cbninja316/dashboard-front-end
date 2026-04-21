"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@/lib/api/client";
import type { TenantDto } from "@/lib/types";
import { Plus, ExternalLink, Users, Settings, CreditCard } from "lucide-react";
import Link from "next/link";

export default function AdminPage() {
  const [tenants, setTenants] = useState<TenantDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ slug: "", name: "", customDomain: "" });
  const [creating, setCreating] = useState(false);

  const load = async () => {
    try {
      const data = await adminApi.getAllTenants();
      setTenants(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load tenants");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await adminApi.createTenant({
        slug: form.slug,
        name: form.name,
        customDomain: form.customDomain || undefined,
      });
      setForm({ slug: "", name: "", customDomain: "" });
      setShowCreate(false);
      await load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to create tenant");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-8">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-brand-red">Super Admin</h1>
          <p className="text-sm text-gray-500 mt-1">Manage all client websites from one place.</p>
        </div>
        <button onClick={() => setShowCreate(!showCreate)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> New Tenant
        </button>
      </div>

      {error && (
        <p className="text-sm text-brand-red bg-brand-red-light px-3 py-2 rounded-lg">{error}</p>
      )}

      {/* Create tenant form */}
      {showCreate && (
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Create New Tenant</h2>
          <form onSubmit={handleCreate} className="grid grid-cols-3 gap-4 items-end">
            <div>
              <label className="label">Slug <span className="text-gray-400 font-normal">(URL-safe)</span></label>
              <input className="input" required placeholder="my-client"
                value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} />
            </div>
            <div>
              <label className="label">Business Name</label>
              <input className="input" required placeholder="My Client LLC"
                value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </div>
            <div>
              <label className="label">Custom Domain <span className="text-gray-400 font-normal">(optional)</span></label>
              <input className="input" placeholder="myclient.com"
                value={form.customDomain} onChange={(e) => setForm((f) => ({ ...f, customDomain: e.target.value }))} />
            </div>
            <div className="col-span-3 flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
              <button type="submit" disabled={creating} className="btn-primary">
                {creating ? "Creating…" : "Create Tenant"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tenant list */}
      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-6 h-6 border-2 border-brand-red border-t-transparent rounded-full animate-spin" />
        </div>
      ) : tenants.length === 0 ? (
        <div className="card p-10 text-center text-gray-400 text-sm">
          No tenants yet. Create one above.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tenants.map((tenant) => (
            <div key={tenant.id} className="card p-5 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-gray-900">{tenant.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5 font-mono">{tenant.slug}</p>
                  {tenant.customDomain && (
                    <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                      <ExternalLink className="w-3 h-3" />
                      {tenant.customDomain}
                    </p>
                  )}
                </div>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                  tenant.isActive
                    ? "bg-green-50 text-green-700"
                    : "bg-gray-100 text-gray-500"
                }`}>
                  {tenant.isActive ? "Active" : "Inactive"}
                </span>
              </div>

              <div className="text-xs text-gray-400 font-mono break-all">
                ID: {tenant.id}
              </div>

              <div className="flex gap-2 pt-1 border-t border-gray-100 flex-wrap">
                <Link
                  href={`/admin/tenants/${tenant.id}`}
                  className="btn-secondary text-xs flex items-center gap-1.5 flex-1 justify-center"
                >
                  <Users className="w-3.5 h-3.5" /> Members
                </Link>
                <Link
                  href={`/admin/tenants/${tenant.id}/settings`}
                  className="btn-secondary text-xs flex items-center gap-1.5 flex-1 justify-center"
                >
                  <Settings className="w-3.5 h-3.5" /> Settings
                </Link>
                <Link
                  href={`/admin/tenants/${tenant.id}/billing`}
                  className="btn-secondary text-xs flex items-center gap-1.5 flex-1 justify-center"
                >
                  <CreditCard className="w-3.5 h-3.5" /> Billing
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
