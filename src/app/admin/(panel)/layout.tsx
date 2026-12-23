import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdminPage } from "@/server/admin-guard";
import { getAdminLocale } from "@/server/admin-locale";

export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  const session = await requireAdminPage();
  const contentLocale = await getAdminLocale();
  return (
    <AdminShell user={{ name: session.name, email: session.email, role: session.role }} contentLocale={contentLocale}>
      {children}
    </AdminShell>
  );
}
