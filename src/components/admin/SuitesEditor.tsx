"use client";

import { useState } from "react";
import { LOCATION_IDS, slugify, type SuiteRecord } from "@/lib/content";
import { Loading, move, PageHead, PhotoField, PhotoList, Thumb, useBookingCounts, useContentData, useNotice } from "./content-ui";
import { didone } from "@/lib/fonts";
import { btnGhost, btnPrimary, inputCls, inr, labelCls, Modal, useAdminContent } from "./shared";

const blank = (): SuiteRecord => ({
  slug: "",
  name: "",
  theme: "",
  location: "jp-nagar",
  price: 0,
  gst: 18,
  size: "",
  guests: 2,
  short: "",
  description: "",
  features: [],
  image: "",
  gallery: [],
  tone: "from-[#c99a5b] to-[#6b4a2b]",
});

/** Admin → Suites: everything about each suite as shown on the website. */
export function SuitesEditor() {
  const { data, error, save } = useContentData();
  const counts = useBookingCounts();
  const { getLocation } = useAdminContent();
  const notice = useNotice();
  const [editing, setEditing] = useState<{ index: number; suite: SuiteRecord } | null>(null);
  const [busy, setBusy] = useState(false);

  if (!data) return (<><PageHead eyebrow="Website content" title="Suites" /><Loading error={error} /></>);
  const suites = data.suites;

  const persist = async (next: SuiteRecord[], message: string) => {
    setBusy(true);
    try {
      await save("suites", next);
      notice.ok(message);
      return true;
    } catch (e) {
      notice.fail(e);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const remove = (i: number) => {
    const s = suites[i];
    if ((counts?.[s.slug] ?? 0) > 0) return notice.fail(new Error(`${s.name} has bookings, so it can't be deleted. Hide it from the website instead.`));
    if (!confirm(`Delete ${s.name}? It will disappear from the website.`)) return;
    persist(suites.filter((_, j) => j !== i), `${s.name} deleted.`);
  };

  return (
    <div>
      <PageHead
        eyebrow="Website content"
        title="Suites"
        intro="Names, prices, photos and descriptions shown on the website. Changes go live as soon as you save."
        action={<button className={btnPrimary} onClick={() => setEditing({ index: -1, suite: blank() })}>+ Add suite</button>}
      />
      <div className="mt-4">{notice.view}</div>

      <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {suites.map((s, i) => (
          <SuiteTile
            key={s.slug}
            suite={s}
            locationName={getLocation(s.location).name}
            bookings={counts?.[s.slug]}
            first={i === 0}
            last={i === suites.length - 1}
            busy={busy}
            onEdit={() => setEditing({ index: i, suite: structuredClone(s) })}
            onToggle={() =>
              persist(
                suites.map((x, j) => (j === i ? { ...x, hidden: !x.hidden || undefined } : x)),
                s.hidden ? `${s.name} is back on the website.` : `${s.name} is hidden from the website.`,
              )
            }
            onMove={(by) => persist(move(suites, i, by), "Order saved.")}
            onDelete={() => remove(i)}
          />
        ))}
      </div>

      {editing && (
        <SuiteForm
          suite={editing.suite}
          isNew={editing.index === -1}
          busy={busy}
          onClose={() => setEditing(null)}
          onSave={async (suite) => {
            const next = editing.index === -1 ? [...suites, suite] : suites.map((x, j) => (j === editing.index ? suite : x));
            if (await persist(next, `${suite.name} saved.`)) setEditing(null);
          }}
        />
      )}
    </div>
  );
}

/** Accent colour for a suite: the first colour of its placeholder gradient (e.g. "from-[#c99a5b] …"). */
const accent = (tone: string) => tone.match(/#[0-9a-f]{3,8}/i)?.[0] ?? "#b8924a";

const tileBtn =
  "inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-stone-200 bg-white px-4 text-sm font-medium text-stone-700 transition hover:border-[#d9b36c] hover:text-stone-900 disabled:opacity-40";
const tileIcon =
  "inline-flex h-9 w-9 items-center justify-center rounded-full text-stone-500 transition hover:bg-[#d9b36c]/15 hover:text-[#8f6f33] disabled:opacity-30 disabled:hover:bg-transparent";

/** One suite as a photo card, as guests see it, with the admin actions underneath. */
function SuiteTile({
  suite: s,
  locationName,
  bookings,
  first,
  last,
  busy,
  onEdit,
  onToggle,
  onMove,
  onDelete,
}: {
  suite: SuiteRecord;
  locationName: string;
  bookings?: number;
  first: boolean;
  last: boolean;
  busy: boolean;
  onEdit: () => void;
  onToggle: () => void;
  onMove: (by: -1 | 1) => void;
  onDelete: () => void;
}) {
  const photos = (s.image ? 1 : 0) + (s.gallery?.length ?? 0);
  // Themed suites read "Tulum Suite"; flats and homes keep their own name
  const isSuite = !/\b(flat|home|villa|apartment)\b/i.test(s.name);
  const tag = s.guests > 2 ? "Family friendly" : "Couple friendly";
  return (
    <article className={`group flex flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm transition hover:shadow-md ${s.hidden ? "opacity-75" : ""}`}>
      <div className="relative aspect-[3/2] overflow-hidden" style={{ borderBottom: `3px solid ${accent(s.tone)}` }}>
        <Thumb src={s.image ?? s.gallery?.[0]} className={`h-full w-full transition-transform duration-700 group-hover:scale-105 ${s.hidden ? "grayscale" : ""}`} />
        <span className="absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-sm">{tag}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className={`${didone.className} text-[1.7rem] leading-tight text-stone-900`}>
            {s.name} {isSuite && <em className="text-[#b8924a]">Suite</em>}
          </h3>
          {s.hidden ? (
            <span className="mt-1 shrink-0 rounded-full border border-stone-300 px-2.5 py-0.5 text-xs font-medium text-stone-500">Hidden</span>
          ) : (
            <span className="mt-1 shrink-0 rounded-full border border-emerald-600/40 px-2.5 py-0.5 text-xs font-medium text-emerald-700">On website</span>
          )}
        </div>
        {s.theme && <p className="mt-1 text-sm text-stone-500">{s.theme}</p>}
        <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-[#8f6f33]">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
            <path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21Z" />
            <circle cx="12" cy="9.5" r="2.5" />
          </svg>
          {locationName}
        </p>
        <p className="mt-2 text-lg font-semibold text-[#8f6f33]">
          {inr(s.price)} <span className="text-sm font-normal text-stone-600">/ night</span>
        </p>
        <p className="mt-1 text-sm text-stone-500">
          Up to {s.guests} guests · {s.features.length} features · {photos} photo{photos === 1 ? "" : "s"}
          {bookings !== undefined && ` · ${bookings} booking${bookings === 1 ? "" : "s"}`}
        </p>

        <div className="mt-auto flex items-center gap-2 pt-5">
          <button className={tileBtn} onClick={onEdit}>
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
              <path d="M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4" strokeLinejoin="round" />
            </svg>
            Edit
          </button>
          <button className={tileBtn} onClick={onToggle} disabled={busy}>
            {s.hidden ? "Show" : "Hide"}
          </button>
          <a href={`/rooms/${s.slug}`} target="_blank" className={tileIcon} aria-label={`Open ${s.name} on the website`} title="Open on the website">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
              <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
          <span className="ml-auto flex">
            <button className={tileIcon} onClick={() => onMove(-1)} disabled={first || busy} aria-label="Move earlier" title="Move earlier">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="m6 15 6-6 6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <button className={tileIcon} onClick={() => onMove(1)} disabled={last || busy} aria-label="Move later" title="Move later">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <button className={`${tileIcon} hover:!bg-rose-50 hover:!text-rose-700`} onClick={onDelete} disabled={busy} aria-label={`Delete ${s.name}`} title="Delete">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M9 7V4h6v3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </span>
        </div>
      </div>
    </article>
  );
}

function SuiteForm({ suite, isNew, busy, onClose, onSave }: { suite: SuiteRecord; isNew: boolean; busy: boolean; onClose: () => void; onSave: (s: SuiteRecord) => void }) {
  const { locations } = useAdminContent();
  const [f, setF] = useState(suite);
  const [features, setFeatures] = useState(suite.features.join("\n"));
  const set = <K extends keyof SuiteRecord>(k: K, v: SuiteRecord[K]) => setF((x) => ({ ...x, [k]: v }));
  const text = (k: "name" | "theme" | "size" | "short" | "description") => ({
    value: (f[k] as string) ?? "",
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(k, e.target.value),
    className: inputCls,
  });

  return (
    <Modal open onClose={onClose} title={isNew ? "Add a suite" : `Edit ${suite.name}`} wide>
      <form
        className="grid gap-5 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          onSave({
            ...f,
            slug: isNew ? slugify(f.slug || f.name) : f.slug,
            features: features.split("\n").map((x) => x.trim()).filter(Boolean),
          });
        }}
      >
        <label>
          <span className={labelCls}>Name</span>
          <input required {...text("name")} />
        </label>
        <label>
          <span className={labelCls}>Theme</span>
          <input {...text("theme")} placeholder="e.g. Boho Chic" />
        </label>
        <label>
          <span className={labelCls}>Location</span>
          <select value={f.location} onChange={(e) => set("location", e.target.value as SuiteRecord["location"])} className={inputCls}>
            {LOCATION_IDS.map((id) => (
              <option key={id} value={id}>{locations.find((l) => l.id === id)?.name ?? id}</option>
            ))}
          </select>
        </label>
        <label>
          <span className={labelCls}>Web address</span>
          <input
            value={isNew ? f.slug || slugify(f.name) : f.slug}
            onChange={(e) => set("slug", slugify(e.target.value))}
            disabled={!isNew}
            className={`${inputCls} disabled:bg-stone-100 disabled:text-stone-500`}
          />
          <span className="mt-1 block text-xs text-stone-500">/rooms/{(isNew ? f.slug || slugify(f.name) : f.slug) || "…"}{!isNew && " (fixed, so old links and bookings keep working)"}</span>
        </label>
        <label>
          <span className={labelCls}>Price per night (₹)</span>
          <input required type="number" min={0} value={f.price} onChange={(e) => set("price", Number(e.target.value))} className={inputCls} />
        </label>
        <label>
          <span className={labelCls}>GST %</span>
          <input required type="number" min={0} max={28} value={f.gst} onChange={(e) => set("gst", Number(e.target.value))} className={inputCls} />
        </label>
        <label>
          <span className={labelCls}>Max guests</span>
          <input required type="number" min={1} max={30} value={f.guests} onChange={(e) => set("guests", Number(e.target.value))} className={inputCls} />
        </label>
        <label>
          <span className={labelCls}>Size</span>
          <input {...text("size")} placeholder="e.g. 900 sq ft" />
        </label>
        <label className="sm:col-span-2">
          <span className={labelCls}>One-line summary</span>
          <input {...text("short")} placeholder="Shown on suite cards" />
        </label>
        <label className="sm:col-span-2">
          <span className={labelCls}>Description</span>
          <textarea rows={4} {...text("description")} />
        </label>
        <label className="sm:col-span-2">
          <span className={labelCls}>Features (one per line)</span>
          <textarea rows={4} value={features} onChange={(e) => setFeatures(e.target.value)} className={inputCls} placeholder={"Private sunken jacuzzi\nSmart TV"} />
        </label>
        <div className="sm:col-span-2">
          <PhotoField label="Main photo" value={f.image} onChange={(v) => set("image", v)} />
        </div>
        <div className="sm:col-span-2">
          <PhotoList label="More photos (suite page)" value={f.gallery ?? []} onChange={(v) => set("gallery", v)} />
        </div>
        <label className="flex items-center gap-3 sm:col-span-2">
          <input type="checkbox" checked={!f.hidden} onChange={(e) => set("hidden", !e.target.checked || undefined)} className="h-4 w-4 accent-[#b8924a]" />
          <span className="text-sm">Show this suite on the website</span>
        </label>
        <div className="flex justify-end gap-3 border-t border-stone-200 pt-5 sm:col-span-2">
          <button type="button" className={btnGhost} onClick={onClose}>Cancel</button>
          <button type="submit" className={btnPrimary} disabled={busy}>{busy ? "Saving…" : "Save suite"}</button>
        </div>
      </form>
    </Modal>
  );
}
