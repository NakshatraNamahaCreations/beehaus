"use client";

import { useState } from "react";
import { slugify, type AddonRecord } from "@/lib/content";
import { IconBtn, Loading, move, PageHead, PhotoField, Thumb, useContentData, useNotice } from "./content-ui";
import { btnGhost, btnPrimary, Card, inputCls, inr, labelCls, Modal } from "./shared";

const blank = (): AddonRecord => ({ slug: "", name: "", description: "", price: 0, gst: 5, image: "", tone: "from-[#d9b36c] to-[#5b3d1c]" });

/** Admin → Add-ons: the celebration decor packages guests can add to a booking. */
export function AddonsEditor() {
  const { data, error, save } = useContentData();
  const notice = useNotice();
  const [editing, setEditing] = useState<{ index: number; addon: AddonRecord } | null>(null);
  const [busy, setBusy] = useState(false);

  if (!data) return (<><PageHead eyebrow="Website content" title="Add-ons" /><Loading error={error} /></>);
  const addons = data.addons;

  const persist = async (next: AddonRecord[], message: string) => {
    setBusy(true);
    try {
      await save("addons", next);
      notice.ok(message);
      return true;
    } catch (e) {
      notice.fail(e);
      return false;
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHead
        eyebrow="Website content"
        title="Add-ons"
        intro="Celebration decor guests can add when booking (offered at JP Nagar 7th Phase). Prices here are used for new bookings."
        action={<button className={btnPrimary} onClick={() => setEditing({ index: -1, addon: blank() })}>+ Add add-on</button>}
      />
      <div className="mt-4">{notice.view}</div>

      {addons.length === 0 && <p className="mt-6 text-sm text-stone-500">No add-ons yet. The add-ons section is hidden on the website until you add one.</p>}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {addons.map((a, i) => (
          <Card key={a.slug} className={`flex gap-4 p-4 ${a.hidden ? "opacity-70" : ""}`}>
            <Thumb src={a.image} className="h-24 w-24 shrink-0 rounded-lg" />
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2 font-semibold">
                {a.name}
                {a.hidden && <span className="rounded-full bg-stone-200 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-stone-600">Hidden</span>}
              </p>
              <p className="text-sm text-stone-500">{inr(a.price)} + {a.gst}% GST</p>
              <p className="mt-1 line-clamp-2 text-sm text-stone-500">{a.description}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <IconBtn label="Move up" disabled={i === 0 || busy} onClick={() => persist(move(addons, i, -1), "Order saved.")}>↑</IconBtn>
                <IconBtn label="Move down" disabled={i === addons.length - 1 || busy} onClick={() => persist(move(addons, i, 1), "Order saved.")}>↓</IconBtn>
                <button className={`${btnGhost} !px-3 !py-1.5`} onClick={() => setEditing({ index: i, addon: { ...a } })}>Edit</button>
                <button
                  className={`${btnGhost} !px-3 !py-1.5`}
                  disabled={busy}
                  onClick={() => persist(addons.map((x, j) => (j === i ? { ...x, hidden: !x.hidden || undefined } : x)), a.hidden ? `${a.name} is back on the website.` : `${a.name} is hidden.`)}
                >
                  {a.hidden ? "Show" : "Hide"}
                </button>
                <button
                  className={`${btnGhost} !px-3 !py-1.5 text-rose-700 hover:border-rose-300 hover:bg-rose-50`}
                  disabled={busy}
                  onClick={() => confirm(`Delete ${a.name}?`) && persist(addons.filter((_, j) => j !== i), `${a.name} deleted.`)}
                >
                  Delete
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {editing && (
        <AddonForm
          addon={editing.addon}
          isNew={editing.index === -1}
          busy={busy}
          onClose={() => setEditing(null)}
          onSave={async (addon) => {
            const next = editing.index === -1 ? [...addons, addon] : addons.map((x, j) => (j === editing.index ? addon : x));
            if (await persist(next, `${addon.name} saved.`)) setEditing(null);
          }}
        />
      )}
    </div>
  );
}

function AddonForm({ addon, isNew, busy, onClose, onSave }: { addon: AddonRecord; isNew: boolean; busy: boolean; onClose: () => void; onSave: (a: AddonRecord) => void }) {
  const [f, setF] = useState(addon);
  const set = <K extends keyof AddonRecord>(k: K, v: AddonRecord[K]) => setF((x) => ({ ...x, [k]: v }));
  return (
    <Modal open onClose={onClose} title={isNew ? "Add an add-on" : `Edit ${addon.name}`}>
      <form
        className="grid gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          onSave({ ...f, slug: isNew ? slugify(f.name) : f.slug });
        }}
      >
        <label>
          <span className={labelCls}>Name</span>
          <input required value={f.name} onChange={(e) => set("name", e.target.value)} className={inputCls} />
        </label>
        <label>
          <span className={labelCls}>Description</span>
          <textarea rows={3} value={f.description} onChange={(e) => set("description", e.target.value)} className={inputCls} />
        </label>
        <div className="grid grid-cols-2 gap-4">
          <label>
            <span className={labelCls}>Price (₹)</span>
            <input required type="number" min={0} value={f.price} onChange={(e) => set("price", Number(e.target.value))} className={inputCls} />
          </label>
          <label>
            <span className={labelCls}>GST %</span>
            <input required type="number" min={0} max={28} value={f.gst} onChange={(e) => set("gst", Number(e.target.value))} className={inputCls} />
          </label>
        </div>
        <PhotoField label="Photo" value={f.image} onChange={(v) => set("image", v)} />
        <label className="flex items-center gap-3">
          <input type="checkbox" checked={!f.hidden} onChange={(e) => set("hidden", !e.target.checked || undefined)} className="h-4 w-4 accent-[#b8924a]" />
          <span className="text-sm">Show on the website and booking form</span>
        </label>
        <div className="flex justify-end gap-3 border-t border-stone-200 pt-5">
          <button type="button" className={btnGhost} onClick={onClose}>Cancel</button>
          <button type="submit" className={btnPrimary} disabled={busy}>{busy ? "Saving…" : "Save add-on"}</button>
        </div>
      </form>
    </Modal>
  );
}
