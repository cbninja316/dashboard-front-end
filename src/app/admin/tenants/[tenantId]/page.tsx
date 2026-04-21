"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@/lib/api/client";
import type { TenantDetailDto } from "@/lib/types";
import { UserMinus, ChevronLeft } from "lucide-react";
import Link from "next/link";
import { use } from "react";

export default function TenantDetailPage({ params }: { params: Promise<{ tenantId: string }> }) {
  const { tenantId } = use(params);
  const [tenant, setTenant] = useState<TenantDetailDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newUserId, setNewUserId] = useState("");
  const [newRole, setNewRole] = useState("Editor");
  const [assigning, setAssigning] = useState(false);

  const load = async () => {
    try {
      const data = await adminApi.getTenantDetail(tenantId);
      setTenant(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load tenant");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [tenantId]);

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    setAssigning(true);
    try {
      await adminApi.assignUser(tenantId, newUserId, newRole);
      setNewUserId("");
      await load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to assign user");
    } finally {
      setAssigning(false);
    }
  };

  const handleRemove = async (userId: string) => {
    if (!confirm("Remove this user from the tenant?")) return;
    try {
      await adminApi.removeUser(tenantId, userId);
      await load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to remove user");
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-6 h-6 border-2 border-brand-red border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-8">
      <div>
        <Link href="/admin" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-3">
          <ChevronLeft className="w-4 h-4" /> All Tenants
        </Link>
        <h1 className="font-serif text-2xl font-bold text-brand-red">{tenant?.name}</h1>
        <p className="text-sm text-gray-400 font-mono mt-1">{tenantId}</p>
      </div>

      {error && (
        <p className="text-sm text-brand-red bg-brand-red-light px-3 py-2 rounded-lg">{error}</p>
      )}

      {/* Assign user */}
      <div className="card p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Assign User</h2>
        <form onSubmit={handleAssign} className="flex gap-3 items-end">
          <div className="flex-1">
            <label className="label">User ID</label>
            <input className="input font-mono text-sm" required placeholder="Paste user GUID"
              value={newUserId} onChange={(e) => setNewUserId(e.target.value)} />
          </div>
          <div className="w-36">
            <label className="label">Role</label>
            <select className="input" value={newRole} onChange={(e) => setNewRole(e.target.value)}>
              <option>Viewer</option>
              <option>Editor</option>
              <option>Owner</option>
            </select>
          </div>
          <button type="submit" disabled={assigning} className="btn-primary">
            {assigning ? "Assigning…" : "Assign"}
          </button>
        </form>
      </div>

      {/* Members table */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Members ({tenant?.members.length ?? 0})</h2>
        </div>
        {tenant?.members.length === 0 ? (
          <p className="px-5 py-8 text-center text-gray-400 text-sm">No members assigned yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-500 uppercase tracking-wide border-b border-gray-100">
                <th className="px-5 py-3 font-semibold">Name</th>
                <th className="px-5 py-3 font-semibold">Email</th>
                <th className="px-5 py-3 font-semibold">Role</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {tenant?.members.map((m) => (
                <tr key={m.userId} className="border-t border-gray-50 hover:bg-gray-50">
                  <td className="px-5 py-3 font-medium text-gray-900">{m.firstName} {m.lastName}</td>
                  <td className="px-5 py-3 text-gray-500">{m.email}</td>
                  <td className="px-5 py-3">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-700">
                      {m.role}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => handleRemove(m.userId)}
                      className="p-1.5 text-gray-400 hover:text-brand-red hover:bg-brand-red-light rounded-lg transition-colors"
                    >
                      <UserMinus className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
