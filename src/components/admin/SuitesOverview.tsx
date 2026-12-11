"use client";

import Link from "next/link";
import { Thumb, useBookingCounts } from "./content-ui";
import { Card, inr, useAdminContent } from "./shared";

/** Dashboard card: every suite as it appears on the website, with its booking count from the database. */
export function SuitesOverview() {
  const { suites, addons, gallery } = useAdminContent();
  const counts = useBookingCounts();

  return (
    <Card className="mt-8">
      <div className="flex items-center justify-between border-b border-stone-200 px-6 py-5">
        <h2 className="text-lg font-semibold text-stone-900">Suites on the website</h2>
        <Link href="/admin/suites" className="text-sm font-medium text-[#b8924a] hover:text-[#8f6f33]">
          Manage suites
        </Link>
      </div>

      <div className="grid gap-4 p-6 sm:grid-cols-2 xl:grid-cols-3">
        {suites.map((s) => {
          const n = counts?.[s.slug] ?? 0;
          return (
            <Link
              key={s.slug}
              href="/admin/suites"
              className={`flex items-center gap-4 rounded-xl border border-stone-200 p-3 transition hover:border-[#d9b36c] hover:shadow-sm ${s.hidden ? "opacity-60" : ""}`}
            >
              <Thumb src={s.image ?? s.gallery?.[0]} className="h-16 w-16 shrink-0 rounded-lg" />
              <span className="min-w-0">
                <span className="block truncate font-semibold text-stone-900">
                  {s.name} {s.hidden && <span className="text-xs font-normal text-stone-400">(hidden)</span>}
                </span>
                <span className="block text-sm text-stone-500">{inr(s.price)}/night</span>
                <span className="block text-sm text-stone-500">{counts ? `${n} booking${n === 1 ? "" : "s"}` : "…"}</span>
              </span>
            </Link>
          );
        })}
      </div>

      <div className="flex gap-6 px-6 pb-6 text-sm text-[#b8924a]">
        <Link href="/admin/addons" className="hover:text-[#8f6f33]">{addons.length} add-ons</Link>
        <Link href="/admin/gallery" className="hover:text-[#8f6f33]">{gallery.length} gallery photos</Link>
      </div>
    </Card>
  );
}
