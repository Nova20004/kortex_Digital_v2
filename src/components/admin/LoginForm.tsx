"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { AdminIcon } from "@/components/admin/AdminIcons";
import { SubmitButton } from "@/components/admin/FormControls";
import { AE_EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { loginAction, type LoginState } from "@/server/actions/auth";

const initialState: LoginState = { status: "idle" };

const inputClass =
  "min-h-12 w-full rounded-2xl border border-[var(--color-border)] bg-white px-3.5 text-sm text-[var(--color-text)] outline-none transition focus:border-[var(--color-odoo)] focus:ring-2 focus:ring-[#714b67]/15 aria-[invalid=true]:border-rose-400";

export function LoginForm({ next }: { next: string }) {
  const [state, formAction] = useActionState(loginAction, initialState);
  const [showPassword, setShowPassword] = useState(false);
  const errorId = useId();
  const alertRef = useRef<HTMLParagraphElement>(null);
  const hasError = state.status !== "idle";

  useEffect(() => {
    if (hasError) alertRef.current?.focus();
  }, [state, hasError]);

  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className="absolute -right-2 -top-5 z-10 rotate-3 rounded-lg bg-amber-200 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-amber-950 shadow-[0_2px_0_rgba(15,23,42,0.12),0_8px_18px_rgba(15,23,42,0.10)] ring-1 ring-black/5"
      >
        Accès sécurisé
      </span>
      <div className="rounded-3xl border border-[var(--color-border)] bg-white p-7 shadow-[0_30px_80px_rgba(15,23,42,0.12)] sm:p-9">
        <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-[var(--color-text)]">
          Connexion
        </h2>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">Identifiez-vous avec votre compte Kortex.</p>

        <form action={formAction} className="mt-6 grid gap-4" aria-describedby={hasError ? errorId : undefined}>
          <input type="hidden" name="next" value={next} />

          <AnimatePresence initial={false}>
            {hasError ? (
              <motion.p
                key={`${state.status}-${state.message}`}
                ref={alertRef}
                id={errorId}
                role="alert"
                tabIndex={-1}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3, ease: AE_EASE }}
                className={cn(
                  "flex items-start gap-2 rounded-2xl border px-4 py-3 text-sm font-medium outline-none",
                  state.status === "rate_limited"
                    ? "border-amber-200 bg-amber-50 text-amber-900"
                    : "border-rose-200 bg-rose-50 text-rose-900",
                )}
              >
                <AdminIcon name={state.status === "rate_limited" ? "lock" : "alert"} className="mt-0.5 h-4 w-4 shrink-0" />
                {state.message}
              </motion.p>
            ) : null}
          </AnimatePresence>

          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-semibold text-[var(--color-text)]">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              maxLength={254}
              autoComplete="username"
              defaultValue={state.email}
              aria-invalid={state.status === "error" ? true : undefined}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-semibold text-[var(--color-text)]">
              Mot de passe
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                maxLength={200}
                autoComplete="current-password"
                aria-invalid={state.status === "error" ? true : undefined}
                className={cn(inputClass, "pr-12")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-pressed={showPassword}
                aria-controls="password"
                className="absolute inset-y-0 right-1 my-auto inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-500 transition hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text)]"
              >
                <span className="sr-only">{showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}</span>
                <AdminIcon name={showPassword ? "eyeOff" : "eye"} className="h-5 w-5" />
              </button>
            </div>
          </div>

          <SubmitButton pendingLabel="Vérification…" className="mt-2 min-h-12 w-full">
            Se connecter
          </SubmitButton>
        </form>

        <p className="mt-6 border-t border-[var(--color-border)] pt-4 text-xs leading-5 text-[var(--color-text-muted)]">
          Accès réservé. Après 10 tentatives en 15 minutes, la connexion est temporairement bloquée depuis votre réseau.
        </p>
      </div>
    </div>
  );
}
