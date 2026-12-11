"use client";

import { apiCredentials, apiUrl } from "@/lib/api-base";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ContentRecord } from "@/lib/content";
import { api, btnGhost, labelCls } from "./shared";

// ── Loading and saving website content ──

/** The editable content, fresh from the database, and a save() that stores one section and refreshes the admin. */
export function useContentData() {
  const router = useRouter();
  const [data, setData] = useState<ContentRecord | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<ContentRecord>("/api/admin/content")
      .then(setData)
      .catch((e) => setError((e as Error).message));
  }, []);

  const save = async <K extends keyof ContentRecord>(section: K, value: ContentRecord[K]) => {
    const res = await api<{ content: ContentRecord }>("/api/admin/content", { method: "PUT", body: JSON.stringify({ section, value }) });
    setData(res.content);
    router.refresh(); // suite names etc. in the rest of the admin
    return res.content;
  };

  return { data, error, save };
}

/** Booking counts per suite (cancelled left out). */
export function useBookingCounts() {
  const [counts, setCounts] = useState<Record<string, number> | null>(null);
  useEffect(() => {
    api<{ counts: Record<string, number> }>("/api/admin/suites")
      .then((d) => setCounts(d.counts))
      .catch(() => setCounts({}));
  }, []);
  return counts;
}

// ── Photos ──

const MAX_SIDE = 2000; // px: plenty for full-screen photos, and keeps uploads small

/** Shrink a photo in the browser before upload (large phone photos are 5–15 MB). */
async function shrink(file: File): Promise<Blob> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error("Please choose a JPG, PNG or WebP photo.");
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size < 1_500_000) return file;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not read that photo."))), "image/jpeg", 0.86),
  );
}

/** Upload one photo and return its address on the site. */
export async function uploadPhoto(file: File): Promise<string> {
  const blob = await shrink(file);
  const form = new FormData();
  form.append("file", blob, file.name.replace(/\.\w+$/, "") + (blob.type === "image/jpeg" ? ".jpg" : ""));
  const res = await fetch(apiUrl("/api/admin/media"), { method: "POST", body: form, credentials: apiCredentials });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error || "Upload failed. Please try again.");
  return (data as { url: string }).url;
}

/** A small preview of a site photo. */
export function Thumb({ src, className = "" }: { src?: string; className?: string }) {
  return (
    <span className={`block overflow-hidden bg-stone-100 ${className}`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- admin previews; no optimisation needed
        <img src={src} alt="" className="h-full w-full object-cover" loading="lazy" />
      ) : (
        <span className="flex h-full w-full items-center justify-center text-xs text-stone-400">No photo</span>
      )}
    </span>
  );
}

/** Hidden file input + button; calls onFiles with what was picked. */
export function PickPhotos({ onFiles, multiple, children, disabled }: { onFiles: (files: File[]) => void; multiple?: boolean; children: ReactNode; disabled?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          if (files.length) onFiles(files);
        }}
      />
      <button type="button" className={btnGhost} onClick={() => input.current?.click()} disabled={disabled}>
        {children}
      </button>
    </>
  );
}

/** One photo field: preview, upload / replace, remove. */
export function PhotoField({ label, value, onChange }: { label: string; value?: string; onChange: (v: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const upload = async ([file]: File[]) => {
    setBusy(true);
    setError("");
    try {
      onChange(await uploadPhoto(file));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div>
      <span className={labelCls}>{label}</span>
      <div className="flex items-center gap-4">
        <Thumb src={value} className="h-24 w-32 shrink-0 rounded-lg" />
        <div className="flex flex-wrap gap-2">
          <PickPhotos onFiles={upload} disabled={busy}>
            {busy ? "Uploading…" : value ? "Replace photo" : "Upload photo"}
          </PickPhotos>
          {value && (
            <button type="button" className={btnGhost} onClick={() => onChange("")}>
              Remove
            </button>
          )}
        </div>
      </div>
      {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}
    </div>
  );
}

/** A row of photos that can be added to, reordered and removed. */
export function PhotoList({ label, value, onChange }: { label: string; value: string[]; onChange: (v: string[]) => void }) {
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState("");
  const add = async (files: File[]) => {
    setError("");
    setBusy(files.length);
    const urls: string[] = [];
    for (const f of files) {
      try {
        urls.push(await uploadPhoto(f));
      } catch (e) {
        setError((e as Error).message);
      }
      setBusy((n) => n - 1);
    }
    onChange([...value, ...urls]);
  };
  return (
    <div>
      <div className="flex items-center justify-between">
        <span className={labelCls}>{label}</span>
        <PickPhotos onFiles={add} multiple disabled={busy > 0}>
          {busy > 0 ? `Uploading ${busy}…` : "+ Add photos"}
        </PickPhotos>
      </div>
      {value.length === 0 ? (
        <p className="mt-2 rounded-lg border border-dashed border-stone-300 p-4 text-center text-sm text-stone-500">No photos yet.</p>
      ) : (
        <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
          {value.map((src, i) => (
            <div key={src + i} className="group relative">
              <Thumb src={src} className="aspect-[4/3] rounded-lg" />
              <div className="absolute inset-x-1 bottom-1 flex justify-between opacity-90">
                <span className="flex gap-1">
                  <IconBtn label="Move left" disabled={i === 0} onClick={() => onChange(move(value, i, -1))}>←</IconBtn>
                  <IconBtn label="Move right" disabled={i === value.length - 1} onClick={() => onChange(move(value, i, 1))}>→</IconBtn>
                </span>
                <IconBtn label="Remove photo" onClick={() => onChange(value.filter((_, j) => j !== i))}>✕</IconBtn>
              </div>
            </div>
          ))}
        </div>
      )}
      {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}
    </div>
  );
}

export function IconBtn({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="flex h-7 min-w-7 items-center justify-center rounded-md bg-white/95 px-1.5 text-xs text-stone-700 shadow ring-1 ring-stone-200 transition hover:bg-stone-100 disabled:opacity-30"
    >
      {children}
    </button>
  );
}

/** Move item i one place up (-1) or down (+1). */
export function move<T>(list: T[], i: number, by: -1 | 1) {
  const j = i + by;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

/** Page header used by the content pages. */
export function PageHead({ eyebrow, title, intro, action }: { eyebrow: string; title: string; intro?: string; action?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b8924a]">{eyebrow}</p>
        <h1 className="mt-1 text-2xl font-semibold sm:text-3xl">{title}</h1>
        {intro && <p className="mt-2 max-w-2xl text-sm text-stone-500">{intro}</p>}
      </div>
      {action}
    </header>
  );
}

/** Small green "Saved" / red error line that clears itself. */
export function useNotice() {
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  useEffect(() => {
    if (!notice?.ok) return;
    const t = setTimeout(() => setNotice(null), 3500);
    return () => clearTimeout(t);
  }, [notice]);
  const view = notice && (
    <p className={`rounded-lg px-4 py-3 text-sm ${notice.ok ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-700"}`} role="status">
      {notice.text}
    </p>
  );
  return { view, ok: (text: string) => setNotice({ ok: true, text }), fail: (e: unknown) => setNotice({ ok: false, text: (e as Error).message ?? String(e) }) };
}

export function Loading({ error }: { error?: string }) {
  return error ? (
    <p className="mt-6 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
  ) : (
    <p className="mt-6 flex items-center text-sm text-stone-500">
      <span className="mr-3 h-5 w-5 animate-spin rounded-full border-2 border-stone-300 border-t-[#b8924a]" />
      Loading…
    </p>
  );
}
