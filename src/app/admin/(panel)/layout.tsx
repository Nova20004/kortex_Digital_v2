import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdminPage } from "@/server/admin-guard";

export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  const session = await requireAdminPage();
  return (
    <AdminShell user={{ name: session.name, email: session.email, role: session.role }}>{children}</AdminShell>
  );
}
