"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useActionState, useState } from "react";
import { AdminIcon } from "@/components/admin/AdminIcons";
import { FormMessage, SelectField, SubmitButton, TextField, useActionForm } from "@/components/admin/FormControls";
import { dateTimeFormat, roleLabels } from "@/components/admin/labels";
import { Badge, buttonStyles } from "@/components/admin/ui";
import { AE_EASE } from "@/lib/motion";
import {
  createUserAction,
  deleteUserAction,
  resetUserPasswordAction,
  updateUserAction,
} from "@/server/actions/settings";
import type { ActionState } from "@/server/admin-guard";

type Role = "ADMIN" | "EDITOR" | "VIEWER";

export type ManagedUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  lastLoginAt: string | null;
};

const roleOptions = (["ADMIN", "EDITOR", "VIEWER"] as const).map((role) => ({ value: role, label: roleLabels[role] }));

const roleTones: Record<Role, string> = {
  ADMIN: "bg-[#f6eef4] text-[var(--color-odoo)] ring-[#e6d3e1]",
  EDITOR: "bg-blue-50 text-blue-800 ring-blue-200",
  VIEWER: "bg-slate-100 text-slate-700 ring-slate-200",
};

function CreateUserForm({ minPasswordLength }: { minPasswordLength: number }) {
  const { state, pending, onSubmit, formRef } = useActionForm(createUserAction);
  const [formKey, setFormKey] = useState(0);
  const [handledState, setHandledState] = useState(state);
  if (state !== handledState) {
    setHandledState(state);
    if (state.status === "success") setFormKey((key) => key + 1);
  }
  const fields = state.fields ?? {};

  return (
    <form key={formKey} ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
      <TextField id="new-user-name" name="name" label="Nom" required maxLength={120} autoComplete="off" error={fields.name} />
      <TextField
        id="new-user-email"
        name="email"
        type="email"
        label="Email"
        required
        maxLength={254}
        inputMode="email"
        autoComplete="off"
        error={fields.email}
      />
      <SelectField id="new-user-role" name="role" label="Rôle" options={roleOptions} defaultValue="VIEWER" error={fields.role} />
      <TextField
        id="new-user-password"
        name="password"
        type="password"
        label="Mot de passe initial"
        required
        minLength={minPasswordLength}
        maxLength={200}
        autoComplete="new-password"
        hint={`${minPasswordLength} caractères minimum, haché en argon2id.`}
        error={fields.password}
      />
      <div className="space-y-3 sm:col-span-2">
        <FormMessage status={state.status} message={state.message} />
        <SubmitButton pending={pending} pendingLabel="Création…">
          <AdminIcon name="plus" className="h-4 w-4" />
          Créer le compte
        </SubmitButton>
      </div>
    </form>
  );
}

function UserRow({ user, isSelf, minPasswordLength }: { user: ManagedUser; isSelf: boolean; minPasswordLength: number }) {
  const [open, setOpen] = useState(false);
  const { state: updateState, pending: updatePending, onSubmit: onUpdate, formRef: updateRef } = useActionForm(updateUserAction);
  const {
    state: passwordState,
    pending: passwordPending,
    onSubmit: onPassword,
    formRef: passwordRef,
  } = useActionForm(resetUserPasswordAction);
  const [deleteState, deleteAction] = useActionState<ActionState, FormData>(deleteUserAction, { status: "idle" });
  const panelId = `user-panel-${user.id}`;

  return (
    <li className="rounded-2xl border border-[var(--color-border)] bg-white">
      <div className="flex flex-wrap items-center gap-3 px-4 py-3">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-bg-subtle)] text-sm font-bold text-[var(--color-text)]"
        >
          {user.name.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-[var(--color-text)]">
            {user.name}
            {isSelf ? <span className="ml-2 text-xs font-medium text-[var(--color-text-muted)]">(vous)</span> : null}
          </p>
          <p className="truncate text-xs text-[var(--color-text-muted)]">
            {user.email} · {user.lastLoginAt ? `dernière connexion ${dateTimeFormat.format(new Date(user.lastLoginAt))}` : "jamais connecté"}
          </p>
        </div>
        <Badge tone={roleTones[user.role]}>{roleLabels[user.role]}</Badge>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls={panelId}
          className={buttonStyles.ghost}
        >
          {open ? "Fermer" : "Gérer"}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: AE_EASE }}
            className="overflow-hidden"
          >
            <div className="grid gap-5 border-t border-[var(--color-border)] px-4 py-4 lg:grid-cols-2">
              <form ref={updateRef} onSubmit={onUpdate} noValidate className="space-y-3">
                <h3 className="text-sm font-bold text-[var(--color-text)]">Profil et rôle</h3>
                <input type="hidden" name="id" value={user.id} />
                <TextField
                  id={`name-${user.id}`}
                  name="name"
                  label="Nom"
                  defaultValue={user.name}
                  maxLength={120}
                  error={updateState.fields?.name}
                />
                <SelectField
                  id={`role-${user.id}`}
                  name="role"
                  label="Rôle"
                  options={roleOptions}
                  defaultValue={user.role}
                  disabled={isSelf}
                  hint={isSelf ? "Votre propre rôle ne peut pas être modifié ici." : "Un changement de rôle ferme ses sessions ouvertes."}
                  error={updateState.fields?.role}
                />
                {isSelf ? <input type="hidden" name="role" value={user.role} /> : null}
                <FormMessage status={updateState.status} message={updateState.message} />
                <SubmitButton pending={updatePending} variant="secondary">
                  Enregistrer
                </SubmitButton>
              </form>

              <div className="space-y-5">
                <form ref={passwordRef} onSubmit={onPassword} noValidate className="space-y-3">
                  <h3 className="text-sm font-bold text-[var(--color-text)]">Nouveau mot de passe</h3>
                  <input type="hidden" name="id" value={user.id} />
                  <TextField
                    id={`password-${user.id}`}
                    name="password"
                    type="password"
                    label="Mot de passe"
                    minLength={minPasswordLength}
                    maxLength={200}
                    autoComplete="new-password"
                    hint="Ferme toutes ses sessions ouvertes."
                    error={passwordState.fields?.password}
                  />
                  <FormMessage status={passwordState.status} message={passwordState.message} />
                  <SubmitButton pending={passwordPending} variant="secondary" pendingLabel="Remplacement…">
                    <AdminIcon name="key" className="h-4 w-4" />
                    Remplacer le mot de passe
                  </SubmitButton>
                </form>

                {!isSelf ? (
                  <form
                    action={deleteAction}
                    onSubmit={(event) => {
                      if (!window.confirm(`Supprimer définitivement le compte de ${user.name} ?`)) event.preventDefault();
                    }}
                    className="space-y-2 rounded-2xl border border-rose-200 bg-rose-50/60 p-3"
                  >
                    <input type="hidden" name="id" value={user.id} />
                    <p className="text-xs text-rose-900">Le journal d&apos;audit conserve ses actions, sans lien vers le compte.</p>
                    <SubmitButton variant="danger" pendingLabel="Suppression…">
                      <AdminIcon name="trash" className="h-4 w-4" />
                      Supprimer le compte
                    </SubmitButton>
                    <FormMessage status={deleteState.status} message={deleteState.message} />
                  </form>
                ) : null}
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </li>
  );
}

export function UsersManager({
  users,
  currentUserId,
  minPasswordLength,
}: {
  users: ManagedUser[];
  currentUserId: string;
  minPasswordLength: number;
}) {
  return (
    <div className="space-y-6">
      <ul className="space-y-2">
        {users.map((user) => (
          <UserRow key={user.id} user={user} isSelf={user.id === currentUserId} minPasswordLength={minPasswordLength} />
        ))}
      </ul>
      <div className="rounded-3xl border border-dashed border-[var(--color-border)] p-4 sm:p-5">
        <h3 className="mb-4 text-sm font-bold text-[var(--color-text)]">Ajouter un compte</h3>
        <CreateUserForm minPasswordLength={minPasswordLength} />
      </div>
    </div>
  );
}
