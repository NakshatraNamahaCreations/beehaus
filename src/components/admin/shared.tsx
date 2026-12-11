"use client";

import { apiCredentials, apiUrl } from "@/lib/api-base";
import type { ReactNode } from "react";
import { useContent } from "../ContentProvider";

export type Status = "pending" | "confirmed" | "checked_in" | "checked_out" | "cancelled";

export type BookingRow = {
  id: string;
  ref: string;
  suite: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  name: string;
  phone: string;
  email?: string;
  addons: string[];
  notes?: string;
  adminNotes?: string;
  amount?: { stay: number; stayGst: number; addons: number; total: number };
  status: Status;
  source: "website" | "admin";
  createdAt: string;
};

export const STATUS: Record<Status, { label: string; badge: string; bar: string }> = {
  pending: { label: "Pending", badge: "bg-amber-50 text-amber-800 ring-amber-200", bar: "bg-amber-400/90 text-amber-950" },
  confirmed: { label: "Confirmed", badge: "bg-emerald-50 text-emerald-800 ring-emerald-200", bar: "bg-emerald-500/90 text-white" },
  checked_in: { label: "Checked in", badge: "bg-sky-50 text-sky-800 ring-sky-200", bar: "bg-sky-500/90 text-white" },
  checked_out: { label: "Checked out", badge: "bg-stone-100 text-stone-600 ring-stone-200", bar: "bg-stone-400/80 text-white" },
  cancelled: { label: "Cancelled", badge: "bg-rose-50 text-rose-700 ring-rose-200", bar: "bg-rose-300 text-rose-950" },
};

export function StatusBadge({ status }: { status: Status }) {
  const s = STATUS[status];
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[0.68rem] font-semibold ring-1 ring-inset ${s.badge}`}>{s.label}</span>;
}

/** Website content for the admin pages, including suites and add-ons hidden from the website. */
export function useAdminContent() {
  const c = useContent();
  return {
    ...c,
    suites: c.allSuites,
    addons: c.allAddons,
    suiteName: (slug: string) => c.getSuite(slug)?.name ?? slug,
    suiteOptions: c.allSuites.map((s) => ({ value: s.slug, label: s.hidden ? `${s.name} (hidden)` : s.name })),
  };
}
export const inr = (n?: number) => (typeof n === "number" ? "₹" + n.toLocaleString("en-IN") : "-");

/** Small fetch helper that returns parsed JSON and throws the API's error message. */
export async function api<T = unknown>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(apiUrl(url), { credentials: apiCredentials, ...init, headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  return data as T;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-stone-200/80 bg-white shadow-sm ${className}`}>{children}</div>;
}

export const inputCls =
  "w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 outline-none transition focus:border-[#b8924a] focus:ring-2 focus:ring-[#d9b36c]/30";
export const labelCls = "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500";
export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-[#1c1b19] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#b8924a] disabled:opacity-50";
export const btnGhost =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 transition hover:border-stone-400 hover:bg-stone-50 disabled:opacity-50";

/** Right-side modal / drawer. */
export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-stone-900/40 backdrop-blur-[2px]" onClick={onClose}>
      <div
        className={`flex h-full w-full flex-col overflow-y-auto bg-white shadow-2xl ${wide ? "max-w-2xl" : "max-w-lg"}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-stone-200 bg-white px-4 py-3 sm:px-6 sm:py-4">
          <h2 className="text-lg font-semibold text-stone-900">{title}</h2>
          <button onClick={onClose} className="rounded-lg p-2 text-stone-500 hover:bg-stone-100" aria-label="Close">
            ✕
          </button>
        </div>
        <div className="flex-1 p-4 sm:p-6">{children}</div>
      </div>
    </div>
  );
}
