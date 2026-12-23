import type { Metadata } from "next";
import Link from "next/link";
import { AdminIcon } from "@/components/admin/AdminIcons";
import { UsersManager } from "@/components/admin/UsersManager";
import { WebhookSettingsForm } from "@/components/admin/WebhookSettingsForm";
import {
  auditActionLabels,
  auditEntityLabels,
  dateTimeFormat,
  roleDescriptions,
  roleLabels,
} from "@/components/admin/labels";
import { Badge, Card, EmptyState, PageHeader, buttonStyles } from "@/components/admin/ui";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { can } from "@/lib/rbac";
import { getWebhookSettings, listAuditLog, listUsers } from "@/server/admin-data";
import { requireAdminPage } from "@/server/admin-guard";
import { PASSWORD_MIN_LENGTH, WEBHOOK_SECRET_MIN_LENGTH } from "@/server/schemas";
import { SIGNATURE_TOLERANCE_SECONDS } from "@/server/webhook";

export const metadata: Metadata = { title: "Paramètres" };

type SearchParams = Record<string, string | string[] | undefined>;

const VERIFY_SNIPPET = `const crypto = require("node:crypto");

// rawBody : corps brut reçu, avant JSON.parse (option "Raw Body" du nœud Webhook n8n)
function verifyKortex(secret, timestamp, rawBody, signature) {
  if (!/^\\d+$/.test(timestamp)) return false;
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > ${SIGNATURE_TOLERANCE_SECONDS}) return false;
  const expected = "sha256=" + crypto
    .createHmac("sha256", secret)
    .update(\`\${timestamp}.\${rawBody}\`)
    .digest("hex");
  return expected.length === signature.length &&
    crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}`;

function readAuditFilter(params: SearchParams) {
  const entity = typeof params.entity === "string" && params.entity in auditEntityLabels ? params.entity : undefined;
  const page = Math.max(1, Math.min(10_000, Number.parseInt(typeof params.page === "string" ? params.page : "1", 10) || 1));
  return { entityType: entity, page };
}

function auditQuery(entity: string | undefined, page = 1): string {
  const query = new URLSearchParams();
  if (entity) query.set("entity", entity);
  if (page > 1) query.set("page", String(page));
  const value = query.toString();
  return `/admin/settings${value ? `?${value}` : ""}#journal`;
}

function SectionTitle({ id, icon, title, description }: { id: string; icon: "send" | "shield" | "history" | "key"; title: string; description: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#f6eef4] text-[var(--color-odoo)]">
        <AdminIcon name={icon} className="h-5 w-5" />
      </span>
      <div>
        <h2 id={id} className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--color-text)]">
          {title}
        </h2>
        <p className="text-sm text-[var(--color-text-muted)]">{description}</p>
      </div>
    </div>
  );
}

function AdminOnly() {
  return (
    <p className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      <AdminIcon name="lock" className="mt-0.5 h-4 w-4 shrink-0" />
      Réservé aux administrateurs.
    </p>
  );
}

export default async function AdminSettingsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const session = await requireAdminPage();
  const canManageWebhook = can(session.role, "settings.webhook");
  const canManageUsers = can(session.role, "users.manage");
  const filter = readAuditFilter(await searchParams);

  const [webhook, users, audit] = await Promise.all([
    canManageWebhook ? getWebhookSettings() : null,
    canManageUsers ? listUsers() : null,
    listAuditLog(filter),
  ]);

  const sections = [
    { href: "#webhook", label: "Webhook" },
    { href: "#utilisateurs", label: "Utilisateurs" },
    { href: "#journal", label: "Journal d'audit" },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        annotation="réglages sensibles"
        title={
          <>
            <span className="hl">Paramètres</span> et traçabilité
          </>
        }
        description="Webhook sortant signé vers n8n ou Make, comptes et rôles de l'équipe, et journal des actions admin."
      />

      <MotionReveal variant="fade">
        <nav aria-label="Sections des paramètres" className="flex flex-wrap gap-2">
          {sections.map((section) => (
            <a
              key={section.href}
              href={section.href}
              className="inline-flex min-h-10 items-center rounded-full border border-[var(--color-border)] bg-white px-4 text-sm font-semibold text-[var(--color-text)] transition hover:border-[var(--color-odoo)] hover:text-[var(--color-odoo)]"
            >
              {section.label}
            </a>
          ))}
        </nav>
      </MotionReveal>

      <div id="webhook" className="grid scroll-mt-24 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
        <Card className="space-y-5 p-5 sm:p-6" labelledBy="webhook-title">
          <SectionTitle
            id="webhook-title"
            icon="send"
            title="Webhook n8n / Make"
            description="Chaque nouveau lead peut être poussé vers votre automatisation, signé en HMAC-SHA256."
          />
          {webhook ? (
            <>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Badge tone={webhook.enabled ? "bg-emerald-50 text-emerald-800 ring-emerald-200" : "bg-slate-100 text-slate-600 ring-slate-200"}>
                  {webhook.enabled ? "Envoi actif" : "Envoi désactivé"}
                </Badge>
                <Badge tone={webhook.hasSecret ? "bg-blue-50 text-blue-800 ring-blue-200" : "bg-amber-50 text-amber-800 ring-amber-200"}>
                  {webhook.hasSecret ? "Secret enregistré" : "Aucun secret"}
                </Badge>
                {webhook.updatedAt ? (
                  <span className="text-[var(--color-text-muted)]">Modifié le {dateTimeFormat.format(webhook.updatedAt)}</span>
                ) : null}
              </div>
              {!webhook.enabled && webhook.envFallback ? (
                <p className="rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
                  Les variables N8N_WEBHOOK_URL et N8N_WEBHOOK_SECRET sont définies sur le serveur : elles sont utilisées tant que
                  ce webhook n&apos;est pas activé.
                </p>
              ) : null}
              <WebhookSettingsForm
                url={webhook.url}
                enabled={webhook.enabled}
                hasSecret={webhook.hasSecret}
                minSecretLength={WEBHOOK_SECRET_MIN_LENGTH}
              />
            </>
          ) : (
            <AdminOnly />
          )}
        </Card>

        <Card className="paper-grid space-y-4 p-5 sm:p-6" labelledBy="signature-title">
          <SectionTitle
            id="signature-title"
            icon="key"
            title="Vérifier la signature"
            description="À reproduire côté n8n / Make avant de traiter l'événement."
          />
          <ol className="space-y-3 text-sm leading-6 text-[var(--color-text)]">
            <li>
              <span className="font-semibold">1. En-têtes reçus :</span>{" "}
              <code className="font-mono text-xs">X-Kortex-Event</code>,{" "}
              <code className="font-mono text-xs">X-Kortex-Timestamp</code> (secondes Unix) et{" "}
              <code className="font-mono text-xs">X-Kortex-Signature: sha256=&lt;hex&gt;</code>.
            </li>
            <li>
              <span className="font-semibold">2. Chaîne signée :</span>{" "}
              <code className="rounded bg-[#FDE68A]/70 px-1 font-mono text-xs">timestamp.corps</code>, soit la valeur de
              l&apos;en-tête, un point, puis le corps brut exact, avant tout JSON.parse.
            </li>
            <li>
              <span className="font-semibold">3. Calcul :</span> HMAC-SHA256 avec le secret, sortie hexadécimale, préfixée par{" "}
              <code className="font-mono text-xs">sha256=</code>, comparée à temps constant.
            </li>
            <li>
              <span className="font-semibold">4. Anti-rejeu :</span> refuser toute requête dont l&apos;horodatage s&apos;écarte de plus
              de {SIGNATURE_TOLERANCE_SECONDS / 60} minutes de l&apos;heure du récepteur. Le timestamp étant signé, il ne peut pas
              être modifié sans invalider la signature.
            </li>
          </ol>
          <pre className="overflow-x-auto rounded-2xl border border-[var(--color-border)] bg-slate-950 p-4 font-mono text-[11px] leading-5 text-slate-100">
            <code>{VERIFY_SNIPPET}</code>
          </pre>
        </Card>
      </div>

      <Card className="relative space-y-5 p-5 sm:p-6" labelledBy="users-title">
        <span id="utilisateurs" className="absolute -top-24" aria-hidden="true" />
        <SectionTitle
          id="users-title"
          icon="shield"
          title="Utilisateurs et rôles"
          description="Contrôle d'accès vérifié côté serveur à chaque page et chaque action."
        />
        <ul className="grid gap-2 sm:grid-cols-3">
          {(["ADMIN", "EDITOR", "VIEWER"] as const).map((role) => (
            <li key={role} className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)]/60 px-4 py-3">
              <p className="text-sm font-bold text-[var(--color-text)]">{roleLabels[role]}</p>
              <p className="text-xs text-[var(--color-text-muted)]">{roleDescriptions[role]}</p>
            </li>
          ))}
        </ul>
        {users ? (
          <UsersManager
            currentUserId={session.id}
            minPasswordLength={PASSWORD_MIN_LENGTH}
            users={users.map((user) => ({
              id: user.id,
              name: user.name,
              email: user.email,
              role: user.role,
              lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
            }))}
          />
        ) : (
          <AdminOnly />
        )}
      </Card>

      <Card className="relative space-y-5 p-5 sm:p-6" labelledBy="audit-title">
        <span id="journal" className="absolute -top-24" aria-hidden="true" />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionTitle
            id="audit-title"
            icon="history"
            title="Journal d'audit"
            description="Actions admin horodatées. Secrets, mots de passe et adresses email sont masqués."
          />
          <form method="get" action="/admin/settings#journal" className="flex items-end gap-2">
            <div>
              <label htmlFor="entity" className="mb-1 block text-sm font-semibold">
                Domaine
              </label>
              <select
                id="entity"
                name="entity"
                defaultValue={filter.entityType ?? ""}
                className="min-h-11 rounded-2xl border border-[var(--color-border)] bg-white px-3 text-sm outline-none focus:border-[var(--color-odoo)]"
              >
                <option value="">Tous</option>
                {Object.entries(auditEntityLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className={buttonStyles.primary}>
              Filtrer
            </button>
          </form>
        </div>

        <p className="text-sm text-[var(--color-text-muted)]" role="status">
          {audit.total} entrée{audit.total > 1 ? "s" : ""}
        </p>

        {audit.items.length === 0 ? (
          <EmptyState title="Rien à signaler">Aucune action enregistrée pour ce filtre.</EmptyState>
        ) : (
          <ol className="divide-y divide-[var(--color-border)] rounded-2xl border border-[var(--color-border)]">
            {audit.items.map((entry) => (
              <li key={entry.id} className="grid gap-2 px-4 py-3 sm:grid-cols-[170px_minmax(0,1fr)] sm:gap-4">
                <time dateTime={entry.createdAt.toISOString()} className="text-xs tabular-nums text-[var(--color-text-muted)]">
                  {dateTimeFormat.format(entry.createdAt)}
                </time>
                <div className="min-w-0 space-y-1">
                  <p className="text-sm text-[var(--color-text)]">
                    <span className="font-semibold">{auditActionLabels[entry.action] ?? entry.action}</span>
                    <span className="text-[var(--color-text-muted)]"> · {entry.actor ?? "Système ou anonyme"}</span>
                  </p>
                  {Object.keys(entry.details).length > 0 ? (
                    <dl className="flex flex-wrap gap-1.5">
                      {Object.entries(entry.details).map(([key, value]) => (
                        <div
                          key={key}
                          className="inline-flex max-w-full items-center gap-1 rounded-full bg-[var(--color-bg-subtle)] px-2 py-0.5 text-[11px]"
                        >
                          <dt className="font-semibold text-[var(--color-text-muted)]">{key}</dt>
                          <dd className="truncate font-mono text-[var(--color-text)]">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        )}

        {audit.pageCount > 1 ? (
          <nav aria-label="Pagination du journal" className="flex items-center justify-between gap-3">
            {filter.page > 1 ? (
              <Link href={auditQuery(filter.entityType, filter.page - 1)} className={buttonStyles.secondary}>
                Plus récentes
              </Link>
            ) : (
              <span />
            )}
            <span className="text-sm text-[var(--color-text-muted)]">
              Page {filter.page} sur {audit.pageCount}
            </span>
            {filter.page < audit.pageCount ? (
              <Link href={auditQuery(filter.entityType, filter.page + 1)} className={buttonStyles.secondary}>
                Plus anciennes
              </Link>
            ) : (
              <span />
            )}
          </nav>
        ) : null}
      </Card>
    </div>
  );
}
