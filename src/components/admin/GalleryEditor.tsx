"use client";

import { useState } from "react";
import { CATEGORIES, type GalleryItem } from "@/lib/content";
import { IconBtn, Loading, move, PageHead, PickPhotos, Thumb, uploadPhoto, useContentData, useNotice } from "./content-ui";
import { btnPrimary, Card, inputCls } from "./shared";

/** Admin → Gallery: the photos on the website's Gallery page. Edit freely, then save once. */
export function GalleryEditor() {
  const { data, error, save } = useContentData();
  const notice = useNotice();
  const [draft, setDraft] = useState<GalleryItem[] | null>(null);
  const [uploading, setUploading] = useState(0);
  const [saving, setSaving] = useState(false);

  if (!data) return (<><PageHead eyebrow="Website content" title="Gallery" /><Loading error={error} /></>);
  const items = draft ?? data.gallery;
  const dirty = draft !== null;
  const update = (next: GalleryItem[]) => setDraft(next);
  const edit = (i: number, patch: Partial<GalleryItem>) => update(items.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  const add = async (files: File[]) => {
    setUploading(files.length);
    const added: GalleryItem[] = [];
    for (const f of files) {
      try {
        added.push({ image: await uploadPhoto(f), label: f.name.replace(/\.\w+$/, "").replace(/[-_]+/g, " ").slice(0, 60), category: "Suites" });
      } catch (e) {
        notice.fail(e);
      }
      setUploading((n) => n - 1);
    }
    // Functional update: keeps any edits made while the photos were uploading
    if (added.length) setDraft((d) => [...added, ...(d ?? data.gallery)]);
  };

  const commit = async () => {
    setSaving(true);
    try {
      await save("gallery", items);
      setDraft(null);
      notice.ok("Gallery saved. The website shows the new photos now.");
    } catch (e) {
      notice.fail(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="pb-24">
      <PageHead
        eyebrow="Website content"
        title="Gallery"
        intro={`${items.length} photos on the Gallery page. New uploads go to the top; use the arrows to reorder. "Tall" photos take two rows in the grid.`}
        action={
          <PickPhotos onFiles={add} multiple disabled={uploading > 0}>
            {uploading > 0 ? `Uploading ${uploading}…` : "+ Upload photos"}
          </PickPhotos>
        }
      />
      <div className="mt-4">{notice.view}</div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {items.map((g, i) => (
          <Card key={g.image + i} className="overflow-hidden">
            <div className="relative">
              <Thumb src={g.image} className="aspect-[4/3]" />
              <div className="absolute inset-x-2 top-2 flex justify-between">
                <span className="flex gap-1">
                  <IconBtn label="Move earlier" disabled={i === 0} onClick={() => update(move(items, i, -1))}>←</IconBtn>
                  <IconBtn label="Move later" disabled={i === items.length - 1} onClick={() => update(move(items, i, 1))}>→</IconBtn>
                </span>
                <IconBtn label="Remove photo" onClick={() => update(items.filter((_, j) => j !== i))}>✕</IconBtn>
              </div>
            </div>
            <div className="space-y-2 p-3">
              <input value={g.label} onChange={(e) => edit(i, { label: e.target.value })} className={inputCls} aria-label="Caption" placeholder="Caption" />
              <div className="flex items-center gap-3">
                <select value={g.category} onChange={(e) => edit(i, { category: e.target.value as GalleryItem["category"] })} className={inputCls} aria-label="Category">
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
                <label className="flex shrink-0 items-center gap-2 text-sm text-stone-600">
                  <input type="checkbox" checked={!!g.tall} onChange={(e) => edit(i, { tall: e.target.checked || undefined })} className="h-4 w-4 accent-[#b8924a]" />
                  Tall
                </label>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Save bar */}
      {dirty && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-stone-200 bg-white/95 px-4 py-3 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] backdrop-blur lg:left-64">
          <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 sm:px-4">
            <p className="text-sm text-stone-600">You have unsaved changes to the gallery.</p>
            <div className="flex gap-3">
              <button className="text-sm text-stone-500 hover:text-stone-900" onClick={() => setDraft(null)} disabled={saving}>Discard</button>
              <button className={btnPrimary} onClick={commit} disabled={saving || uploading > 0}>{saving ? "Saving…" : "Save gallery"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
