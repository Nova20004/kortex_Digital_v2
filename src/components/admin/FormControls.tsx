"use client";

import { AnimatePresence, motion } from "framer-motion";
import { startTransition, useActionState, useEffect, useRef, type FormEvent, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { AdminIcon } from "@/components/admin/AdminIcons";
import { buttonStyles } from "@/components/admin/ui";
import { AE_EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { ActionState } from "@/server/admin-guard";

/**
 * Soumission sans réinitialisation automatique du formulaire par React : les valeurs saisies
 * restent en place si le serveur renvoie une erreur. Le focus va au premier champ invalide.
 */
export function useActionForm(
  action: (previous: ActionState, formData: FormData) => Promise<ActionState>,
  initialState: ActionState = { status: "idle" },
) {
  const [state, dispatch, pending] = useActionState(action, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status !== "error") return;
    const target = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    target?.focus();
  }, [state]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => dispatch(formData));
  }

  return { state, pending, onSubmit, formRef };
}

const controlBase =
  "w-full rounded-2xl border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-text)] outline-none transition focus:border-[var(--color-odoo)] focus:ring-2 focus:ring-[#714b67]/15 disabled:bg-[var(--color-bg-subtle)] disabled:text-[var(--color-text-muted)] aria-[invalid=true]:border-rose-400";

type BaseFieldProps = {
  id: string;
  name?: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
};

function FieldShell({
  id,
  label,
  hint,
  error,
  required,
  className,
  children,
}: BaseFieldProps & { children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold text-[var(--color-text)]">
        {label}
        {required ? <span className="ml-0.5 text-rose-600" aria-hidden="true">*</span> : null}
      </label>
      {children}
      {hint && !error ? (
        <p id={`${id}-hint`} className="mt-1 text-xs text-[var(--color-text-muted)]">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-xs font-medium text-rose-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function describedBy(id: string, hint?: string, error?: string): string | undefined {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

export function TextField({
  type = "text",
  defaultValue,
  maxLength,
  minLength,
  min,
  max,
  step,
  inputMode,
  autoComplete,
  placeholder,
  disabled,
  onChange,
  ...field
}: BaseFieldProps & {
  type?: string;
  defaultValue?: string | number;
  maxLength?: number;
  minLength?: number;
  min?: number;
  max?: number;
  step?: number | "any";
  inputMode?: "numeric" | "decimal" | "text" | "email";
  autoComplete?: string;
  placeholder?: string;
  disabled?: boolean;
  onChange?: (value: string) => void;
}) {
  return (
    <FieldShell {...field}>
      <input
        id={field.id}
        name={field.name ?? field.id}
        type={type}
        defaultValue={defaultValue}
        required={field.required}
        maxLength={maxLength}
        minLength={minLength}
        min={min}
        max={max}
        step={step}
        inputMode={inputMode}
        autoComplete={autoComplete}
        placeholder={placeholder}
        disabled={disabled}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
        aria-invalid={field.error ? true : undefined}
        aria-describedby={describedBy(field.id, field.hint, field.error)}
        className={cn(controlBase, "min-h-11")}
      />
    </FieldShell>
  );
}

export function TextAreaField({
  defaultValue,
  maxLength,
  rows = 3,
  disabled,
  ...field
}: BaseFieldProps & { defaultValue?: string; maxLength?: number; rows?: number; disabled?: boolean }) {
  return (
    <FieldShell {...field}>
      <textarea
        id={field.id}
        name={field.name ?? field.id}
        defaultValue={defaultValue}
        required={field.required}
        maxLength={maxLength}
        rows={rows}
        disabled={disabled}
        aria-invalid={field.error ? true : undefined}
        aria-describedby={describedBy(field.id, field.hint, field.error)}
        className={cn(controlBase, "py-2 leading-6")}
      />
    </FieldShell>
  );
}

export function SelectField({
  options,
  defaultValue,
  disabled,
  ...field
}: BaseFieldProps & {
  options: { value: string; label: string }[];
  defaultValue?: string;
  disabled?: boolean;
}) {
  return (
    <FieldShell {...field}>
      <select
        id={field.id}
        name={field.name ?? field.id}
        defaultValue={defaultValue}
        required={field.required}
        disabled={disabled}
        aria-invalid={field.error ? true : undefined}
        aria-describedby={describedBy(field.id, field.hint, field.error)}
        className={cn(controlBase, "min-h-11 pr-8")}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

export function SubmitButton({
  children,
  pendingLabel = "Enregistrement…",
  variant = "primary",
  className,
  disabled,
  pending: pendingOverride,
}: {
  children: ReactNode;
  pendingLabel?: string;
  variant?: keyof typeof buttonStyles;
  className?: string;
  disabled?: boolean;
  pending?: boolean;
}) {
  const status = useFormStatus();
  const pending = pendingOverride ?? status.pending;
  return (
    <button
      type="submit"
      disabled={pending || disabled}
      aria-disabled={pending || disabled}
      className={cn(buttonStyles[variant], className)}
    >
      {pending ? (
        <span aria-hidden="true" className="h-3.5 w-3.5 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin" />
      ) : null}
      {pending ? pendingLabel : children}
    </button>
  );
}

/** Message de retour d'une action : annoncé aux lecteurs d'écran, discret visuellement. */
export function FormMessage({ status, message }: { status: "idle" | "success" | "error"; message?: string }) {
  return (
    <div aria-live="polite" className="min-h-0">
      <AnimatePresence initial={false}>
        {status !== "idle" && message ? (
          <motion.p
            key={`${status}-${message}`}
            role={status === "error" ? "alert" : "status"}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: AE_EASE }}
            className={cn(
              "flex items-start gap-2 rounded-2xl border px-4 py-2.5 text-sm font-medium",
              status === "error"
                ? "border-rose-200 bg-rose-50 text-rose-900"
                : "border-emerald-200 bg-emerald-50 text-emerald-900",
            )}
          >
            <AdminIcon name={status === "error" ? "alert" : "check"} className="mt-0.5 h-4 w-4 shrink-0" />
            {message}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
