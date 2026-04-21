"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus } from "lucide-react";
import { scheduleApi } from "@/lib/api/client";
import { useAuth } from "@/lib/hooks/useAuth";
import { getActiveTenantId } from "@/lib/api/client";
import type { ScheduleOverviewDto, ScheduledGuestDto, CreateGuestRequest } from "@/lib/types";
import { GuestRow, GuestTableHeader } from "@/components/schedule/GuestRow";
import { GuestModal } from "@/components/schedule/GuestModal";

export default function SchedulePage() {
  const [overview, setOverview] = useState<ScheduleOverviewDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ScheduledGuestDto | null>(null);

  const { user } = useAuth();
  const userRole = user?.isSuperAdmin
    ? "Owner"
    : user?.tenants.find((t) => t.tenantId.toLowerCase() === getActiveTenantId().toLowerCase())?.role;
  const canEdit = userRole !== "Viewer";

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await scheduleApi.getOverview();
      setOverview(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load schedule");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (data: CreateGuestRequest) => {
    if (editing) {
      await scheduleApi.updateGuest(editing.id, data);
    } else {
      await scheduleApi.createGuest(data);
    }
    await load();
  };

  const handleCancel = async (guestId: string) => {
    if (!confirm("Cancel this appointment?")) return;
    await scheduleApi.cancelGuest(guestId);
    await load();
  };

  const openAdd = () => { setEditing(null); setModalOpen(true); };
  const openEdit = (guest: ScheduledGuestDto) => { setEditing(guest); setModalOpen(true); };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-brand-red border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="card p-6 text-center text-brand-red">
        <p>{error}</p>
        <button onClick={load} className="btn-secondary mt-3">Retry</button>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-10">

        {/* Today's Guests */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h1 className="font-serif text-2xl font-bold text-brand-red">
              Today&apos;s Scheduled Guests
            </h1>
            {canEdit && (
              <button onClick={openAdd} className="btn-primary flex items-center gap-1.5 text-sm">
                <Plus className="w-4 h-4" /> Add Event
              </button>
            )}
          </div>

          <div className="card overflow-hidden">
            {overview?.todaysGuests && overview.todaysGuests.length > 0 ? (
              <>
                <GuestTableHeader />
                {overview.todaysGuests.map((g) => (
                  <GuestRow key={g.id} guest={g} onEdit={openEdit} onCancel={handleCancel} canEdit={canEdit} />
                ))}
              </>
            ) : (
              <div className="px-4 py-10 text-center text-gray-400 text-sm">
                No appointments scheduled for today.
              </div>
            )}
          </div>
        </section>

        {/* Future Guests */}
        <section>
          <h2 className="font-serif text-2xl font-bold text-brand-red mb-4">
            Future Scheduled Guests
          </h2>

          <div className="card overflow-hidden">
            {overview?.futureGuests && overview.futureGuests.length > 0 ? (
              <>
                <GuestTableHeader />
                {overview.futureGuests.map((g) => (
                  <GuestRow key={g.id} guest={g} onEdit={openEdit} onCancel={handleCancel} canEdit={canEdit} />
                ))}
              </>
            ) : (
              <div className="px-4 py-10 text-center text-gray-400 text-sm">
                No upcoming appointments.
              </div>
            )}
          </div>
        </section>

      </div>

      <GuestModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        initial={editing}
      />
    </>
  );
}
