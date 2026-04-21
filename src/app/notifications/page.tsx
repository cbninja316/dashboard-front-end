"use client";

import { useEffect, useState } from "react";
import { notificationApi, getActiveTenantId } from "@/lib/api/client";
import { useAuth } from "@/lib/hooks/useAuth";
import type { NotificationDto } from "@/lib/types";
import { Bell, Plus, Pencil, Trash2, Check, X } from "lucide-react";

function formatDate(d: string) {
  return new Date(d + "T00:00:00").toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
  });
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

export default function NotificationsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<NotificationDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Add form
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newStart, setNewStart] = useState(today());
  const [newEnd, setNewEnd] = useState(today());
  const [adding, setAdding] = useState(false);

  // Inline edit
  const [editId, setEditId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editStart, setEditStart] = useState("");
  const [editEnd, setEditEnd] = useState("");
  const [saving, setSaving] = useState(false);

  const tenantId = getActiveTenantId();
  const userRole = user?.tenants.find(
    (t) => t.tenantId.toLowerCase() === tenantId.toLowerCase()
  )?.role;
  const canEdit = user?.isSuperAdmin || userRole === "Owner" || userRole === "Editor";

  useEffect(() => {
    if (!tenantId) return;
    notificationApi.getAll(tenantId)
      .then(setItems)
      .catch(() => setError("Failed to load notifications"))
      .finally(() => setLoading(false));
  }, [tenantId]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;
    setAdding(true);
    setError("");
    try {
      const item = await notificationApi.create(tenantId, {
        title: newTitle,
        startDate: newStart,
        endDate: newEnd,
      });
      setItems((prev) => [...prev, item].sort((a, b) => a.startDate.localeCompare(b.startDate)));
      setNewTitle("");
      setNewStart(today());
      setNewEnd(today());
      setShowAdd(false);
    } catch {
      setError("Failed to add notification");
    } finally {
      setAdding(false);
    }
  };

  const startEdit = (item: NotificationDto) => {
    setEditId(item.id);
    setEditTitle(item.title);
    setEditStart(item.startDate);
    setEditEnd(item.endDate);
  };

  const cancelEdit = () => setEditId(null);

  const saveEdit = async (id: string) => {
    if (!editTitle) return;
    setSaving(true);
    setError("");
    try {
      const updated = await notificationApi.update(tenantId, id, {
        title: editTitle,
        startDate: editStart,
        endDate: editEnd,
      });
      setItems((prev) =>
        prev.map((i) => (i.id === id ? updated : i))
            .sort((a, b) => a.startDate.localeCompare(b.startDate))
      );
      setEditId(null);
    } catch {
      setError("Failed to save notification");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this notification?")) return;
    setError("");
    try {
      await notificationApi.remove(tenantId, id);
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch {
      setError("Failed to delete notification");
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-6 h-6 border-2 border-brand-red border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const todayStr = today();

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Bell className="w-6 h-6 text-brand-red" />
          <h1 className="font-serif text-2xl font-bold text-brand-red">Notifications</h1>
        </div>
        {canEdit && !showAdd && (
          <button
            onClick={() => setShowAdd(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add Notification
          </button>
        )}
      </div>

      {error && (
        <p className="text-sm text-brand-red bg-brand-red-light px-3 py-2 rounded-lg">{error}</p>
      )}

      {/* Add form */}
      {showAdd && canEdit && (
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-4">New Notification</h2>
          <form onSubmit={handleAdd} className="space-y-4">
            <div>
              <label className="label">Title</label>
              <input
                className="input"
                placeholder="e.g. Holiday hours"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
                autoFocus
              />
            </div>
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="label">Start Date</label>
                <input
                  type="date"
                  className="input"
                  value={newStart}
                  onChange={(e) => setNewStart(e.target.value)}
                  required
                />
              </div>
              <div className="flex-1">
                <label className="label">End Date</label>
                <input
                  type="date"
                  className="input"
                  value={newEnd}
                  min={newStart}
                  onChange={(e) => setNewEnd(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button type="submit" disabled={adding} className="btn-primary flex items-center gap-2">
                <Plus className="w-4 h-4" />
                {adding ? "Adding…" : "Add"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Notifications table */}
      <div className="card overflow-hidden">
        {/* Header */}
        <div className={`grid gap-4 px-6 py-3 bg-gray-50 dark:bg-gray-700 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wide ${canEdit ? "grid-cols-[1fr_11rem_11rem_5rem]" : "grid-cols-[1fr_11rem_11rem]"}`}>
          <span>Title</span>
          <span>Start Date</span>
          <span>End Date</span>
          {canEdit && <span />}
        </div>

        {items.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-gray-400">
            No notifications yet.{canEdit ? " Add one above." : ""}
          </div>
        ) : (
          items.map((item) => {
            const isActive = item.startDate <= todayStr && todayStr <= item.endDate;
            const isEdit = editId === item.id;

            return (
              <div
                key={item.id}
                className={`grid gap-4 px-6 py-3 border-b border-gray-100 last:border-0 items-center ${canEdit ? "grid-cols-[1fr_11rem_11rem_5rem]" : "grid-cols-[1fr_11rem_11rem]"}`}
              >
                {isEdit ? (
                  <>
                    <input
                      className="input py-1.5 text-sm"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      autoFocus
                    />
                    <input
                      type="date"
                      className="input py-1 text-sm"
                      value={editStart}
                      onChange={(e) => setEditStart(e.target.value)}
                    />
                    <input
                      type="date"
                      className="input py-1 text-sm"
                      value={editEnd}
                      min={editStart}
                      onChange={(e) => setEditEnd(e.target.value)}
                    />
                    <div className="flex items-center gap-1 justify-end">
                      <button
                        onClick={() => saveEdit(item.id)}
                        disabled={saving}
                        className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2">
                      {isActive && (
                        <span className="inline-block w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />
                      )}
                      <span className="text-sm text-gray-900 font-medium">{item.title}</span>
                    </div>
                    <span className="text-sm text-gray-600">{formatDate(item.startDate)}</span>
                    <span className="text-sm text-gray-600">{formatDate(item.endDate)}</span>
                    {canEdit && (
                      <div className="flex items-center gap-1 justify-end">
                        <button
                          onClick={() => startEdit(item)}
                          className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-1.5 text-gray-400 hover:text-brand-red hover:bg-brand-red-light rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
