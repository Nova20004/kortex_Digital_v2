"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { AdminIcon, type AdminIconName } from "@/components/admin/AdminIcons";
import { buttonStyles } from "@/components/admin/ui";
import type { ActionState } from "@/server/admin-guard";

const initialState: ActionState = { status: "idle" };

function IconSubmit({ icon, label, disabled }: { icon: AdminIconName; label: string; disabled?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={disabled || pending} className={buttonStyles.ghost} title={label}>
      <AdminIcon name={icon} className="h-4 w-4" />
      <span className="sr-only">{label}</span>
    </button>
  );
}

function TextSubmit({ label, pendingLabel, variant = "ghost" }: { label: string; pendingLabel: string; variant?: "ghost" | "danger" }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={buttonStyles[variant]}>
      {pending ? pendingLabel : label}
    </button>
  );
}

type RowAction = (previous: ActionState, formData: FormData) => Promise<ActionState>;

export type RecordRowActionsProps = {
  id: string;
  title: string;
  status: "DRAFT" | "PUBLISHED";
  editable: boolean;
  isFirst: boolean;
  isLast: boolean;
};

/** Actions d'une ligne de liste ordonnée (projets, retours clients) : ordre, édition, publication, suppression. */
export function RecordRowActions({
  id,
  title,
  status,
  editable,
  isFirst,
  isLast,
  editHref,
  deleteConfirm,
  actions,
}: RecordRowActionsProps & {
  editHref: string;
  deleteConfirm: string;
  actions: { move: RowAction; toggle: RowAction; remove: RowAction };
}) {
  const [moveState, moveAction] = useActionState(actions.move, initialState);
  const [toggleState, toggleAction] = useActionState(actions.toggle, initialState);
  const [deleteState, deleteAction] = useActionState(actions.remove, initialState);
  const error = [moveState, toggleState, deleteState].find((state) => state.status === "error");

  if (!editable) {
    return (
      <div className="flex justify-end">
        <Link href={editHref} className={buttonStyles.ghost}>
          Consulter
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center justify-end gap-0.5">
        <form action={moveAction}>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="direction" value="up" />
          <IconSubmit icon="arrowUp" label={`Monter ${title}`} disabled={isFirst} />
        </form>
        <form action={moveAction}>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="direction" value="down" />
          <IconSubmit icon="arrowDown" label={`Descendre ${title}`} disabled={isLast} />
        </form>
        <Link href={editHref} className={buttonStyles.ghost}>
          Modifier
        </Link>
        <form action={toggleAction}>
          <input type="hidden" name="id" value={id} />
          <TextSubmit label={status === "DRAFT" ? "Publier" : "Dépublier"} pendingLabel={status === "DRAFT" ? "Publication…" : "Retrait…"} />
        </form>
        <form
          action={deleteAction}
          onSubmit={(event) => {
            if (!window.confirm(deleteConfirm)) event.preventDefault();
          }}
        >
          <input type="hidden" name="id" value={id} />
          <TextSubmit label="Supprimer" pendingLabel="Suppression…" variant="danger" />
        </form>
      </div>
      {error?.message ? (
        <p role="alert" className="text-xs font-medium text-rose-700">
          {error.message}
        </p>
      ) : null}
    </div>
  );
}
