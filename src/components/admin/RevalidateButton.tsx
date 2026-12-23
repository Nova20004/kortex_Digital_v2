"use client";

import { useActionState } from "react";
import { AdminIcon } from "@/components/admin/AdminIcons";
import { FormMessage, SubmitButton } from "@/components/admin/FormControls";
import { revalidateSiteAction } from "@/server/actions/content";
import type { ActionState } from "@/server/admin-guard";

export function RevalidateButton() {
  const [state, formAction] = useActionState<ActionState>(revalidateSiteAction, { status: "idle" });
  return (
    <form action={formAction} className="grid gap-3">
      <SubmitButton variant="secondary" pendingLabel="Régénération…">
        <AdminIcon name="refresh" className="h-4 w-4" />
        Régénérer la page et le sitemap
      </SubmitButton>
      <FormMessage status={state.status} message={state.message} />
    </form>
  );
}
