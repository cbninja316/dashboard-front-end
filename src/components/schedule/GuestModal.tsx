"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import type { ScheduledGuestDto, CreateGuestRequest } from "@/lib/types";

interface GuestModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: CreateGuestRequest) => Promise<void>;
  initial?: ScheduledGuestDto | null;
}

const SERVICES = ["Private Fitting", "Group Fitting", "Consultation", "Alterations", "Pick-Up"];

export function GuestModal({ open, onClose, onSave, initial }: GuestModalProps) {
  const [form, setForm] = useState<CreateGuestRequest>({
    fullName: "", phoneNumber: "", email: "",
    service: SERVICES[0], partySize: 1,
    dateTimeRequested: new Date().toISOString().slice(0, 16),
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initial) {
      setForm({
        fullName: initial.fullName,
        phoneNumber: initial.phoneNumber,
        email: initial.email,
        service: initial.service,
        partySize: initial.partySize,
        dateTimeRequested: new Date(initial.dateTimeRequested).toISOString().slice(0, 16),
        notes: initial.notes || "",
      });
    } else {
      setForm({
        fullName: "", phoneNumber: "", email: "",
        service: SERVICES[0], partySize: 1,
        dateTimeRequested: new Date().toISOString().slice(0, 16),
        notes: "",
      });
    }
    setError("");
  }, [initial, open]);

  if (!open) return null;

  const set = (field: keyof CreateGuestRequest, value: string | number) =>
    setForm((f) => ({ ...f, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await onSave({ ...form, dateTimeRequested: new Date(form.dateTimeRequested).toISOString() });
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gray-900">
            {initial ? "Edit Appointment" : "Add Appointment"}
          </h2>
          <button onClick={onClose} className="btn-ghost p-1.5"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Full Name</label>
              <input className="input" required value={form.fullName}
                onChange={(e) => set("fullName", e.target.value)} placeholder="John Doe" />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input" value={form.phoneNumber}
                onChange={(e) => set("phoneNumber", e.target.value)} placeholder="(405) 123-4567" />
            </div>
            <div>
              <label className="label">Party Size</label>
              <input className="input" type="number" min={1} max={20} value={form.partySize}
                onChange={(e) => set("partySize", parseInt(e.target.value))} />
            </div>
            <div className="col-span-2">
              <label className="label">Email</label>
              <input className="input" type="email" value={form.email}
                onChange={(e) => set("email", e.target.value)} placeholder="john@example.com" />
            </div>
            <div>
              <label className="label">Service</label>
              <select className="input" value={form.service}
                onChange={(e) => set("service", e.target.value)}>
                {SERVICES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Date & Time</label>
              <input className="input" type="datetime-local" value={form.dateTimeRequested}
                onChange={(e) => set("dateTimeRequested", e.target.value)} required />
            </div>
            <div className="col-span-2">
              <label className="label">Notes</label>
              <textarea className="input resize-none" rows={3} value={form.notes}
                onChange={(e) => set("notes", e.target.value)}
                placeholder="Any special requests or details…" />
            </div>
          </div>

          {error && <p className="text-sm text-brand-red">{error}</p>}

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? "Saving…" : initial ? "Save Changes" : "Add Appointment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
