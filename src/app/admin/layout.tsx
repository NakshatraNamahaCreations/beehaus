import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";
import { ContentProvider } from "@/components/ContentProvider";
import { getContent } from "@/lib/server/content";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  // Suite names, add-ons etc. for the admin pages (refreshed after every save)
  const content = await getContent();
  return (
    <ContentProvider value={content}>
      <AdminShell>{children}</AdminShell>
    </ContentProvider>
  );
}
