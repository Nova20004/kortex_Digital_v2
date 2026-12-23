"use client";

import { useActionState, useState } from "react";
import { AdminIcon } from "@/components/admin/AdminIcons";
import { FormMessage, SubmitButton, TextField, useActionForm } from "@/components/admin/FormControls";
import { buttonStyles } from "@/components/admin/ui";
import { testWebhookAction, updateWebhookSettingsAction } from "@/server/actions/settings";
import type { ActionState } from "@/server/admin-guard";

const SECRET_BYTES = 32;

function randomSecret(): string {
  const bytes = window.crypto.getRandomValues(new Uint8Array(SECRET_BYTES));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function WebhookSettingsForm({
  url,
  enabled,
  hasSecret,
  minSecretLength,
}: {
  url: string;
  enabled: boolean;
  hasSecret: boolean;
  minSecretLength: number;
}) {
  const { state, pending, onSubmit, formRef } = useActionForm(updateWebhookSettingsAction);
  const [testState, testAction] = useActionState<ActionState>(testWebhookAction, { status: "idle" });
  const [secret, setSecret] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [handledState, setHandledState] = useState(state);
  if (state !== handledState) {
    setHandledState(state);
    if (state.status === "success") {
      setSecret("");
      setRevealed(false);
    }
  }
  const fields = state.fields ?? {};

  return (
    <div className="space-y-5">
      <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-4">
        <TextField
          id="webhook-url"
          name="url"
          type="url"
          label="URL du webhook n8n / Make"
          defaultValue={url}
          maxLength={500}
          inputMode="text"
          autoComplete="off"
          placeholder="https://n8n.exemple.fr/webhook/kortex-leads"
          hint="HTTPS obligatoire. Laissez vide pour ne rien envoyer."
          error={fields.url}
        />

        <div>
          <label htmlFor="webhook-secret" className="mb-1 block text-sm font-semibold text-[var(--color-text)]">
            Secret HMAC
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <input
                id="webhook-secret"
                name="secret"
                type={revealed ? "text" : "password"}
                value={secret}
                onChange={(event) => setSecret(event.target.value)}
                autoComplete="new-password"
                spellCheck={false}
                maxLength={256}
                placeholder={hasSecret ? "********" : `${minSecretLength} caractères minimum`}
                aria-invalid={fields.secret ? true : undefined}
                aria-describedby={fields.secret ? "webhook-secret-error" : "webhook-secret-hint"}
                className="min-h-11 w-full rounded-2xl border border-[var(--color-border)] bg-white py-2 pl-3 pr-11 font-mono text-sm outline-none transition focus:border-[var(--color-odoo)] focus:ring-2 focus:ring-[#714b67]/15 aria-[invalid=true]:border-rose-400"
              />
              <button
                type="button"
                onClick={() => setRevealed((value) => !value)}
                aria-label={revealed ? "Masquer le secret" : "Afficher le secret"}
                aria-pressed={revealed}
                className="absolute inset-y-0 right-1 my-auto inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--color-text-muted)] transition hover:bg-[var(--color-bg-subtle)]"
              >
                <AdminIcon name={revealed ? "eyeOff" : "eye"} className="h-4 w-4" />
              </button>
            </div>
            <button
              type="button"
              className={buttonStyles.secondary}
              onClick={() => {
                setSecret(randomSecret());
                setRevealed(true);
              }}
            >
              <AdminIcon name="key" className="h-4 w-4" />
              Générer un secret
            </button>
          </div>
          {fields.secret ? (
            <p id="webhook-secret-error" className="mt-1 text-xs font-medium text-rose-700">
              {fields.secret}
            </p>
          ) : (
            <p id="webhook-secret-hint" className="mt-1 text-xs text-[var(--color-text-muted)]">
              {hasSecret
                ? "Un secret est enregistré et n'est jamais réaffiché. Laissez vide pour le conserver, ou saisissez-en un nouveau pour le remplacer."
                : "Généré dans votre navigateur. Copiez-le dans n8n / Make avant d'enregistrer : il ne sera plus affiché."}
            </p>
          )}
        </div>

        <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)]/60 px-4 py-3">
          <input
            type="checkbox"
            name="enabled"
            defaultChecked={enabled}
            aria-describedby={fields.enabled ? "webhook-enabled-error" : undefined}
            className="mt-0.5 h-4 w-4 accent-[var(--color-odoo)]"
          />
          <span>
            <span className="block text-sm font-semibold text-[var(--color-text)]">Envoyer chaque nouveau lead</span>
            <span className="block text-xs text-[var(--color-text-muted)]">
              Événement <code className="font-mono">lead.created</code>, envoyé après l&apos;enregistrement du lead, sans le bloquer.
            </span>
            {fields.enabled ? (
              <span id="webhook-enabled-error" className="mt-1 block text-xs font-medium text-rose-700">
                {fields.enabled}
              </span>
            ) : null}
          </span>
        </label>

        <FormMessage status={state.status} message={state.message} />
        <SubmitButton pending={pending}>Enregistrer le webhook</SubmitButton>
      </form>

      <form action={testAction} className="space-y-3 border-t border-[var(--color-border)] pt-4">
        <p className="text-sm text-[var(--color-text-muted)]">
          Envoie un événement <code className="font-mono">webhook.test</code> signé vers l&apos;URL enregistrée, même si
          l&apos;envoi automatique est désactivé.
        </p>
        <SubmitButton variant="secondary" pendingLabel="Envoi…">
          <AdminIcon name="send" className="h-4 w-4" />
          Envoyer un événement de test
        </SubmitButton>
        <FormMessage status={testState.status} message={testState.message} />
      </form>
    </div>
  );
}
