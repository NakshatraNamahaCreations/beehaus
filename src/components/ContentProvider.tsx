"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { findLocation, findSuite, type Content, type LocationId } from "@/lib/content";

type ContentWithHelpers = Content & {
  getSuite: (slug: string) => Content["allSuites"][number] | undefined;
  getLocation: (id: LocationId) => Content["locations"][number];
};

const Ctx = createContext<ContentWithHelpers | null>(null);

/** Makes the website content (as saved in the admin panel) available to client components. */
export function ContentProvider({ value, children }: { value: Content; children: ReactNode }) {
  const withHelpers = useMemo(
    () => ({ ...value, getSuite: (slug: string) => findSuite(value, slug), getLocation: (id: LocationId) => findLocation(value, id) }),
    [value],
  );
  return <Ctx.Provider value={withHelpers}>{children}</Ctx.Provider>;
}

export function useContent() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useContent must be used inside <ContentProvider>");
  return c;
}
