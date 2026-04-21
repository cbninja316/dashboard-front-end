"use client";

import { Pencil, Trash2 } from "lucide-react";
import type { ScheduledGuestDto } from "@/lib/types";

interface GuestRowProps {
  guest: ScheduledGuestDto;
  onEdit: (guest: ScheduledGuestDto) => void;
  onCancel: (guestId: string) => void;
  canEdit?: boolean;
}

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    month: "numeric", day: "numeric", year: "numeric",
    hour: "numeric", minute: "2-digit", hour12: true,
  });
}

export function GuestRow({ guest, onEdit, onCancel, canEdit = true }: GuestRowProps) {
  return (
    <div className="border-t border-gray-100 first:border-0">
      {/* Main row */}
      <div className="grid grid-cols-[2fr_1.5fr_2fr_1.5fr_0.8fr_2fr_5rem] gap-4 px-4 py-3 items-center text-sm">
        <span className="font-medium text-gray-900">{guest.fullName}</span>
        <span className="text-gray-600">{guest.phoneNumber}</span>
        <span className="text-gray-600 truncate">{guest.email}</span>
        <span className="text-gray-600">{guest.service}</span>
        <span className="text-gray-600">{guest.partySize}</span>
        <span className="text-gray-600">{formatDateTime(guest.dateTimeRequested)}</span>
        <div className="flex items-center gap-1">
          {canEdit && (
            <>
              <button
                onClick={() => onEdit(guest)}
                className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                onClick={() => onCancel(guest.id)}
                className="p-1.5 text-gray-400 hover:text-brand-red hover:bg-brand-red-light rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>
      {/* Notes row */}
      {guest.notes && (
        <div className="px-4 pb-3 -mt-1">
          <p className="text-xs text-gray-500">Note: {guest.notes}</p>
        </div>
      )}
    </div>
  );
}

export function GuestTableHeader() {
  return (
    <div className="grid grid-cols-[2fr_1.5fr_2fr_1.5fr_0.8fr_2fr_5rem] gap-4 px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-200">
      <span>Full Name</span>
      <span>Phone Number</span>
      <span>Email</span>
      <span>Service</span>
      <span>Party</span>
      <span>Date/Time Requested</span>
      <span />
    </div>
  );
}
