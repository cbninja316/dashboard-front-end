"use client";

import { useEffect, useState, useCallback } from "react";
import { adminBillingApi } from "@/lib/api/client";
import type { BillingItemDto, BillingPaymentDto } from "@/lib/types";
import { Plus, Trash2, Pencil, Check, X, RefreshCw, Calendar, ChevronDown, ChevronUp, History } from "lucide-react";
import { use } from "react";

function formatDate(d: string | null) {
  if (!d) return null;
  return new Date(d + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function formatDateTime(d: string) {
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function TenantBillingPage({ params }: { params: Promise<{ tenantId: string }> }) {
  const { tenantId } = use(params);
  const [items, setItems] = useState<BillingItemDto[]>([]);
  const [history, setHistory] = useState<BillingPaymentDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);

  // New item form
  const [newName, setNewName] = useState("");
  const [newAmount, setNewAmount] = useState("");
  const [newRecurring, setNewRecurring] = useState(false);
  const [newDueDate, setNewDueDate] = useState("");
  const [adding, setAdding] = useState(false);

  // Inline edit state
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editRecurring, setEditRecurring] = useState(false);
  const [editDueDate, setEditDueDate] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    Promise.all([
      adminBillingApi.getItems(tenantId),
      adminBillingApi.getHistory(tenantId),
    ])
      .then(([i, h]) => { setItems(i); setHistory(h); })
      .catch(() => setError("Failed to load billing items"))
      .finally(() => setLoading(false));
  }, [tenantId]);

  useEffect(() => { load(); }, [load]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(newAmount);
    if (!newName || isNaN(amount)) return;
    setAdding(true);
    try {
      const item = await adminBillingApi.createItem(tenantId, {
        name: newName,
        amount,
        isRecurring: newRecurring,
        dueDate: newRecurring && newDueDate ? newDueDate : null,
      });
      setItems((prev) => [...prev, item]);
      setNewName("");
      setNewAmount("");
      setNewRecurring(false);
      setNewDueDate("");
    } catch {
      setError("Failed to add item");
    } finally {
      setAdding(false);
    }
  };

  const startEdit = (item: BillingItemDto) => {
    setEditId(item.id);
    setEditName(item.name);
    setEditAmount(item.amount.toString());
    setEditRecurring(item.isRecurring);
    setEditDueDate(item.dueDate ?? "");
  };

  const cancelEdit = () => setEditId(null);

  const saveEdit = async (itemId: string) => {
    const amount = parseFloat(editAmount);
    if (!editName || isNaN(amount)) return;
    setSaving(true);
    try {
      const updated = await adminBillingApi.updateItem(tenantId, itemId, {
        name: editName,
        amount,
        isRecurring: editRecurring,
        dueDate: editRecurring && editDueDate ? editDueDate : null,
      });
      setItems((prev) => prev.map((i) => (i.id === itemId ? updated : i)));
      setEditId(null);
    } catch {
      setError("Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (itemId: string) => {
    try {
      await adminBillingApi.deleteItem(tenantId, itemId);
      setItems((prev) => prev.filter((i) => i.id !== itemId));
    } catch {
      setError("Failed to delete item");
    }
  };

  const total = items.reduce((sum, item) => sum + item.amount, 0);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-6 h-6 border-2 border-brand-red border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl font-bold text-brand-red">Billing</h1>
        <p className="text-sm text-gray-500 mt-0.5">Itemize charges for this tenant. They appear on the owner's Payments page.</p>
      </div>

      {error && (
        <p className="text-sm text-brand-red bg-brand-red-light px-3 py-2 rounded-lg">{error}</p>
      )}

      {/* Line items */}
      <div className="card overflow-hidden">
        <div className="grid grid-cols-[1fr_8rem_9rem_10rem_5rem] gap-4 px-6 py-3 bg-gray-50 dark:bg-gray-700 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wide">
          <span>Description</span>
          <span className="text-right">Amount</span>
          <span className="text-center">Frequency</span>
          <span className="text-center">Due Date</span>
          <span />
        </div>

        {items.length === 0 && (
          <div className="px-6 py-8 text-sm text-gray-400 text-center">No billing items yet. Add one below.</div>
        )}

        {items.map((item) => (
          <div key={item.id} className="grid grid-cols-[1fr_8rem_9rem_10rem_5rem] gap-4 px-6 py-3 border-b border-gray-100 items-center">
            {editId === item.id ? (
              <>
                <input
                  className="input py-1.5 text-sm"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  autoFocus
                />
                <input
                  className="input py-1.5 text-sm text-right"
                  type="number" step="0.01" min="0"
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                />
                <div className="flex items-center justify-center gap-2">
                  <label className="flex items-center gap-1.5 text-sm text-gray-600 cursor-pointer select-none">
                    <input type="checkbox" checked={editRecurring}
                      onChange={(e) => { setEditRecurring(e.target.checked); if (!e.target.checked) setEditDueDate(""); }}
                      className="accent-brand-red" />
                    Monthly
                  </label>
                </div>
                <div className="flex justify-center">
                  {editRecurring
                    ? <input type="date" className="input py-1 text-sm" value={editDueDate} onChange={(e) => setEditDueDate(e.target.value)} />
                    : <span className="text-xs text-gray-400">—</span>
                  }
                </div>
                <div className="flex items-center gap-1 justify-end">
                  <button onClick={() => saveEdit(item.id)} disabled={saving} className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors">
                    <Check className="w-4 h-4" />
                  </button>
                  <button onClick={cancelEdit} className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <span className="text-sm text-gray-900">{item.name}</span>
                <span className="text-sm text-gray-900 font-medium text-right">${item.amount.toFixed(2)}</span>
                <div className="flex justify-center">
                  {item.isRecurring
                    ? <span className="inline-flex items-center gap-1 text-xs font-medium bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">
                        <RefreshCw className="w-3 h-3" /> Monthly
                      </span>
                    : <span className="text-xs text-gray-400">One-time</span>
                  }
                </div>
                <div className="flex justify-center">
                  {item.isRecurring && item.dueDate
                    ? <span className="text-sm text-gray-700">{formatDate(item.dueDate)}</span>
                    : <span className="text-xs text-gray-400">—</span>
                  }
                </div>
                <div className="flex items-center gap-1 justify-end">
                  <button onClick={() => startEdit(item)} className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(item.id)} className="p-1.5 text-gray-400 hover:text-brand-red hover:bg-brand-red-light rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </>
            )}
          </div>
        ))}

        {items.length > 0 && (
          <div className="grid grid-cols-[1fr_8rem_9rem_10rem_5rem] gap-4 px-6 py-4 bg-gray-50 dark:bg-gray-700 border-t border-gray-200">
            <span className="font-semibold text-gray-900">Total</span>
            <span className="font-bold text-brand-red text-right">${total.toFixed(2)}</span>
            <span /><span /><span />
          </div>
        )}
      </div>

      {/* Add new item */}
      <div className="card p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Add Line Item</h2>
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="flex gap-3 items-end flex-wrap">
            <div className="flex-1 min-w-48">
              <label className="label">Description</label>
              <input className="input" placeholder="e.g. Monthly dashboard fee"
                value={newName} onChange={(e) => setNewName(e.target.value)} required />
            </div>
            <div className="w-36">
              <label className="label">Amount ($)</label>
              <input className="input" type="number" step="0.01" min="0" placeholder="0.00"
                value={newAmount} onChange={(e) => setNewAmount(e.target.value)} required />
            </div>
            <div className="flex items-center gap-2 pb-2.5">
              <input id="newRecurring" type="checkbox" checked={newRecurring}
                onChange={(e) => { setNewRecurring(e.target.checked); if (!e.target.checked) setNewDueDate(""); }}
                className="accent-brand-red w-4 h-4" />
              <label htmlFor="newRecurring" className="text-sm text-gray-700 cursor-pointer select-none">
                Recurring monthly
              </label>
            </div>
          </div>

          {newRecurring && (
            <div className="w-56">
              <label className="label">Due Date</label>
              <input type="date" className="input" value={newDueDate} onChange={(e) => setNewDueDate(e.target.value)} />
            </div>
          )}

          <div className="flex justify-end">
            <button type="submit" disabled={adding} className="btn-primary flex items-center gap-2">
              <Plus className="w-4 h-4" /> {adding ? "Adding…" : "Add Item"}
            </button>
          </div>
        </form>
      </div>

      {/* Payment History */}
      <div className="card overflow-hidden">
        <button
          onClick={() => setHistoryOpen((o) => !o)}
          className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-gray-500" />
            <span className="font-semibold text-gray-900">Payment History</span>
            {history.length > 0 && (
              <span className="text-xs bg-gray-100 dark:bg-gray-600 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full">
                {history.length}
              </span>
            )}
          </div>
          {historyOpen
            ? <ChevronUp className="w-4 h-4 text-gray-400" />
            : <ChevronDown className="w-4 h-4 text-gray-400" />
          }
        </button>

        {historyOpen && (
          history.length === 0 ? (
            <div className="px-6 py-8 text-center text-gray-400 text-sm border-t border-gray-100">
              No payments recorded yet.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-[1fr_8rem_9rem_10rem_10rem] gap-4 px-6 py-3 bg-gray-50 dark:bg-gray-700 border-t border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                <span>Description</span>
                <span className="text-right">Amount</span>
                <span className="text-center">Frequency</span>
                <span className="text-center">Due Date</span>
                <span className="text-right">Date Paid</span>
              </div>
              {history.map((p) => (
                <div
                  key={p.id}
                  className="grid grid-cols-[1fr_8rem_9rem_10rem_10rem] gap-4 px-6 py-3 border-t border-gray-100 items-center"
                >
                  <span className="text-sm text-gray-700">{p.itemName}</span>
                  <span className="text-sm text-gray-900 font-medium text-right">${p.amountPaid.toFixed(2)}</span>
                  <div className="flex justify-center">
                    {p.isRecurring
                      ? <span className="inline-flex items-center gap-1 text-xs font-medium bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">
                          <RefreshCw className="w-3 h-3" /> Monthly
                        </span>
                      : <span className="text-xs text-gray-400">One-time</span>
                    }
                  </div>
                  <div className="flex justify-center">
                    {p.isRecurring && p.dueDate
                      ? <span className="inline-flex items-center gap-1 text-sm text-gray-600">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          {formatDate(p.dueDate)}
                        </span>
                      : <span className="text-xs text-gray-400">—</span>
                    }
                  </div>
                  <span className="text-sm text-gray-600 text-right">{formatDateTime(p.paidAt)}</span>
                </div>
              ))}
            </>
          )
        )}
      </div>
    </div>
  );
}
