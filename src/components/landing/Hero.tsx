import { EditorWindow, HandArrow, HandNote, Sticker } from "@/components/landing/Decor";
import { LeadCtaButton } from "@/components/landing/LeadCtaButton";
import type { LandingContent } from "@/lib/content";

const workflowNodes = [
  { label: "Webhook WhatsApp", tone: "bg-emerald-500" },
  { label: "Agent IA : extraction", tone: "bg-indigo-500" },
  { label: "Contrôle du stock", tone: "bg-amber-500" },
  { label: "Odoo : créer le devis", tone: "bg-[var(--color-odoo)]" },
];

export function Hero({ hero }: { hero: LandingContent["hero"] }) {
  return (
    <section id="hero" className="relative px-4 pb-6 pt-14 sm:pt-20">
      <div className="relative mx-auto max-w-7xl">
        <div className="mx-auto max-w-4xl text-center">
          <p className="mx-auto inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-white px-3 py-1 text-xs font-medium text-[var(--color-text-muted)]">
            <span className="h-2 w-2 rounded-full bg-[var(--color-emerald)]" aria-hidden="true" />
            {hero.badge}
          </p>
          <p className="mt-6 -rotate-2 font-[family-name:var(--font-hand)] text-2xl font-semibold text-amber-500 sm:text-3xl">
            Marre des ressaisies ?
          </p>
          <h1 className="mt-2 text-balance font-[family-name:var(--font-hand)] text-5xl font-bold leading-[1.05] text-[var(--color-text)] sm:text-7xl">
            {hero.titleLine1}
            <span className="mt-1 block text-[var(--color-odoo)]">
              <span className="hl hl-yellow">{hero.titleLine2}</span>
            </span>
          </h1>
          <p className="mt-6 font-[family-name:var(--font-hand)] text-2xl text-[var(--color-text)] sm:text-3xl">
            {hero.subtitleBefore}
            <span className="hand-underline">{hero.subtitleHighlight}</span> !
          </p>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-[var(--color-text-muted)] sm:text-lg">
            {hero.body.split("Odoo ERP").map((part, index, parts) =>
              index < parts.length - 1 ? (
                <span key={part}>
                  {part}
                  <strong className="font-semibold text-[var(--color-text)]">Odoo ERP</strong>
                </span>
              ) : (
                <span key={part}>{part}</span>
              ),
            )}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <LeadCtaButton intent="AUDIT">{hero.primaryCta}</LeadCtaButton>
            <a
              href="#cas-clients"
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-[var(--color-border)] bg-white px-5 text-sm font-semibold text-[var(--color-text)]"
            >
              {hero.secondaryCta}
            </a>
          </div>
          <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-[var(--color-text-muted)]">
            {["Interlocuteur senior dédié", "Open source, zéro lock-in", "ROI chiffré avant de démarrer"].map(
              (item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <svg viewBox="0 0 16 16" className="h-4 w-4 text-[var(--color-emerald)]" aria-hidden="true">
                    <path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {item}
                </li>
              ),
            )}
          </ul>
          <p className="mt-6 inline-flex -rotate-2 items-center gap-2 text-[var(--color-odoo)]">
            <HandArrow variant="curve" className="h-7 w-10 -scale-x-100 rotate-12" />
            <HandNote className="text-2xl">
              <span className="hl hl-violet">{hero.annotation}</span>
            </HandNote>
          </p>
        </div>

        <div aria-hidden="true" className="pointer-events-none absolute left-0 top-[300px] hidden w-60 -rotate-3 xl:block">
          <Sticker tone="emerald" rotate="rotate-3" className="absolute -right-3 -top-3 z-10">
            Exécuté en 1,8 s
          </Sticker>
          <EditorWindow title="n8n · commande_whatsapp">
            <ol className="space-y-2">
              {workflowNodes.map((node, index) => (
                <li key={node.label} className="relative flex items-center gap-2 rounded-lg border border-[var(--color-border)] bg-white px-2 py-1.5 text-[11px] font-medium">
                  <span className={`h-5 w-5 shrink-0 rounded-md ${node.tone}`} />
                  {node.label}
                  {index < workflowNodes.length - 1 ? (
                    <span className="absolute -bottom-2 left-[17px] h-2 w-px bg-slate-300" />
                  ) : null}
                </li>
              ))}
            </ol>
          </EditorWindow>
          <HandNote className="mt-3 block text-center text-lg text-[var(--color-text-muted)]">
            tourne même la nuit
          </HandNote>
        </div>

        <div aria-hidden="true" className="pointer-events-none absolute right-0 top-[280px] hidden w-64 rotate-2 xl:block">
          <HandArrow variant="curve" className="absolute -bottom-14 left-4 h-12 w-16 rotate-180 text-[var(--color-odoo)]" />
          <Sticker tone="violet" rotate="-rotate-6" className="absolute -left-3 -top-3 z-10">
            Agent IA
          </Sticker>
          <EditorWindow title="Odoo · Assistant commercial">
            <div className="space-y-2 text-[11px] leading-4">
              <p className="ml-auto w-fit rounded-lg bg-emerald-50 px-2 py-1 text-emerald-900">
                Stock dispo pour la réf. A-212 ?
              </p>
              <div className="rounded-lg bg-slate-50 px-2 py-1.5 text-slate-700">
                <span className="font-semibold text-[var(--color-odoo)]">IA</span> 142 unités en stock. Devis
                SO-0142 prêt, livraison jeudi.
              </div>
              <div className="flex gap-1.5">
                <span className="rounded-md bg-[var(--color-odoo)] px-2 py-1 font-semibold text-white">Envoyer</span>
                <span className="rounded-md border border-[var(--color-border)] px-2 py-1">Modifier</span>
              </div>
            </div>
          </EditorWindow>
        </div>
      </div>
    </section>
  );
}
