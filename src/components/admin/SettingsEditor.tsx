"use client";

import { useState, type ReactNode } from "react";
import type { Settings } from "@/lib/content";
import { IconBtn, Loading, move, PageHead, useContentData, useNotice } from "./content-ui";
import { btnGhost, btnPrimary, Card, inputCls, labelCls } from "./shared";

/** Admin → Contact & policies: phone, WhatsApp, email, locations, check-in times and the policy pages. */
export function SettingsEditor() {
  const { data, error, save } = useContentData();
  const notice = useNotice();
  const [draft, setDraft] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);

  if (!data) return (<><PageHead eyebrow="Website content" title="Contact & policies" /><Loading error={error} /></>);
  const s = draft ?? data.settings;
  const dirty = draft !== null;
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setDraft({ ...s, [k]: v });
  const field = (k: "phone" | "whatsapp" | "email" | "instagramHandle" | "instagramUrl" | "checkIn" | "checkOut" | "arrivals") => ({
    value: s[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(k, e.target.value),
    className: inputCls,
  });

  const commit = async () => {
    setSaving(true);
    try {
      await save("settings", s);
      setDraft(null);
      notice.ok("Saved. The website shows the new details now.");
    } catch (e) {
      notice.fail(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="pb-24">
      <PageHead eyebrow="Website content" title="Contact & policies" intro="Shown in the header, footer, contact page, suite pages and the policy pages." />
      <div className="mt-4">{notice.view}</div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Section title="Contact details">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Phone (as shown)"><input {...field("phone")} placeholder="+91 97398 80045" /></Field>
            <Field label="WhatsApp number" hint="Country code + number, digits only"><input {...field("whatsapp")} inputMode="numeric" placeholder="919739880045" /></Field>
            <Field label="Email" wide><input type="email" {...field("email")} /></Field>
            <Field label="Instagram handle"><input {...field("instagramHandle")} placeholder="@beehaus_official" /></Field>
            <Field label="Instagram link"><input {...field("instagramUrl")} placeholder="https://www.instagram.com/…" /></Field>
          </div>
        </Section>

        <Section title="Stay times">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Check-in from"><input {...field("checkIn")} placeholder="2:00 PM" /></Field>
            <Field label="Check-out until"><input {...field("checkOut")} placeholder="10:00 AM" /></Field>
            <Field label="Arrivals line (footer)" wide><input {...field("arrivals")} placeholder="Check-in 2:00 PM – 10:00 PM" /></Field>
          </div>
        </Section>

        {s.locations.map((loc, i) => {
          const setLoc = (patch: Partial<typeof loc>) => set("locations", s.locations.map((l, j) => (j === i ? { ...l, ...patch } : l)));
          return (
            <Section key={loc.id} title={`Location: ${loc.name}`}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Name"><input value={loc.name} onChange={(e) => setLoc({ name: e.target.value })} className={inputCls} /></Field>
                <Field label="Short name"><input value={loc.short} onChange={(e) => setLoc({ short: e.target.value })} className={inputCls} /></Field>
                <Field label="Address" wide><input value={loc.address} onChange={(e) => setLoc({ address: e.target.value })} className={inputCls} /></Field>
                <Field label="Google Maps link" wide hint="Used for “Get directions”"><input value={loc.mapsUrl} onChange={(e) => setLoc({ mapsUrl: e.target.value })} className={inputCls} /></Field>
                <Field label="Map embed link" wide hint="Used for the map on the contact page (a Google Maps link ending in &output=embed)"><input value={loc.embedUrl} onChange={(e) => setLoc({ embedUrl: e.target.value })} className={inputCls} /></Field>
              </div>
            </Section>
          );
        })}

        <Section title="Policies at a glance" hint="Shown on the suites page and each suite page.">
          <Rows
            items={s.policies}
            onChange={(v) => set("policies", v)}
            blank={{ label: "", value: "" }}
            addLabel="+ Add policy"
            render={(p, update) => (
              <div className="grid flex-1 gap-2 sm:grid-cols-[1fr_2fr]">
                <input value={p.label} onChange={(e) => update({ ...p, label: e.target.value })} className={inputCls} placeholder="Label, e.g. Pets" aria-label="Policy label" />
                <input value={p.value} onChange={(e) => update({ ...p, value: e.target.value })} className={inputCls} placeholder="e.g. Not permitted" aria-label="Policy value" />
              </div>
            )}
          />
        </Section>

        <Section title="House rules" hint="The House rules page, in this order.">
          <Rows
            items={s.houseRules}
            onChange={(v) => set("houseRules", v)}
            blank=""
            addLabel="+ Add rule"
            render={(r, update) => <textarea rows={2} value={r} onChange={(e) => update(e.target.value)} className={`${inputCls} flex-1`} aria-label="Rule" />}
          />
        </Section>

        <Section title="Cancellation & refunds" hint="The Cancellation & refunds page." wide>
          <Rows
            items={s.cancellation}
            onChange={(v) => set("cancellation", v)}
            blank={{ title: "", text: "" }}
            addLabel="+ Add section"
            render={(c, update) => (
              <div className="grid flex-1 gap-2">
                <input value={c.title} onChange={(e) => update({ ...c, title: e.target.value })} className={inputCls} placeholder="Heading" aria-label="Heading" />
                <textarea rows={2} value={c.text} onChange={(e) => update({ ...c, text: e.target.value })} className={inputCls} placeholder="Text" aria-label="Text" />
              </div>
            )}
          />
        </Section>
      </div>

      {dirty && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-stone-200 bg-white/95 px-4 py-3 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] backdrop-blur lg:left-64">
          <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 sm:px-4">
            <p className="text-sm text-stone-600">You have unsaved changes.</p>
            <div className="flex gap-3">
              <button className="text-sm text-stone-500 hover:text-stone-900" onClick={() => setDraft(null)} disabled={saving}>Discard</button>
              <button className={btnPrimary} onClick={commit} disabled={saving}>{saving ? "Saving…" : "Save changes"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Section({ title, hint, wide, children }: { title: string; hint?: string; wide?: boolean; children: ReactNode }) {
  return (
    <Card className={`p-6 ${wide ? "xl:col-span-2" : ""}`}>
      <h2 className="text-lg font-semibold">{title}</h2>
      {hint && <p className="mt-1 text-sm text-stone-500">{hint}</p>}
      <div className="mt-5">{children}</div>
    </Card>
  );
}

function Field({ label, hint, wide, children }: { label: string; hint?: string; wide?: boolean; children: ReactNode }) {
  return (
    <label className={wide ? "sm:col-span-2" : ""}>
      <span className={labelCls}>{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-stone-500">{hint}</span>}
    </label>
  );
}

/** An ordered list of rows that can be added, moved and removed. */
function Rows<T>({ items, onChange, blank, addLabel, render }: { items: T[]; onChange: (v: T[]) => void; blank: T; addLabel: string; render: (item: T, update: (v: T) => void) => ReactNode }) {
  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i} className="flex items-start gap-2">
          <span className="mt-2.5 w-6 shrink-0 text-right text-xs font-semibold text-stone-400">{i + 1}</span>
          {render(item, (v) => onChange(items.map((x, j) => (j === i ? v : x))))}
          <span className="flex shrink-0 flex-col gap-1 pt-1 sm:flex-row">
            <IconBtn label="Move up" disabled={i === 0} onClick={() => onChange(move(items, i, -1))}>↑</IconBtn>
            <IconBtn label="Move down" disabled={i === items.length - 1} onClick={() => onChange(move(items, i, 1))}>↓</IconBtn>
            <IconBtn label="Remove" onClick={() => onChange(items.filter((_, j) => j !== i))}>✕</IconBtn>
          </span>
        </div>
      ))}
      <button type="button" className={btnGhost} onClick={() => onChange([...items, structuredClone(blank)])}>{addLabel}</button>
    </div>
  );
}
