import { AppIcon, type AppIconName } from "@/components/landing/AppIcons";
import { EditorWindow, HandArrow, HandNote, StatusMark, Sticker } from "@/components/landing/Decor";
import { SectionHeading } from "@/components/landing/SectionHeading";
import type { LandingContent } from "@/lib/content";

const beforePoints = ["4 outils qui ne se parlent pas", "Relances et exports faits à la main", "Stock juste... une fois par semaine"];
const afterPoints = ["Une seule source de vérité : Odoo", "Contrôles automatiques par n8n et l'IA", "Tableau de bord à jour en temps réel"];

const scattered: { label: string; icon: AppIconName; position: string }[] = [
  { label: "devis_v3_FINAL.xlsx", icon: "accounting", position: "flex left-3 top-4 -rotate-6" },
  { label: "Relance client (mail)", icon: "helpdesk", position: "hidden sm:flex right-3 top-6 rotate-3" },
  { label: "WhatsApp : commande ?", icon: "whatsapp", position: "flex bottom-4 left-3 rotate-2 sm:left-4" },
  { label: "Bon_de_commande.pdf", icon: "invoice", position: "hidden sm:flex bottom-4 right-4 -rotate-3" },
];

const flow: { label: string; icon: AppIconName }[] = [
  { label: "Commande", icon: "whatsapp" },
  { label: "n8n", icon: "workflow" },
  { label: "Odoo", icon: "sales" },
  { label: "Facture", icon: "invoice" },
];

const invoices = [
  { ref: "FAC/2026/0142", amount: "1 240,00 €", status: "Payée", tone: "bg-emerald-100 text-emerald-800" },
  { ref: "FAC/2026/0141", amount: "860,00 €", status: "Envoyée", tone: "bg-blue-100 text-blue-800" },
  { ref: "FAC/2026/0140", amount: "2 115,00 €", status: "Payée", tone: "bg-emerald-100 text-emerald-800" },
];

function ChaosVisual() {
  return (
    <div className="paper-grid relative h-64 overflow-hidden rounded-2xl border border-[var(--color-border)]" aria-hidden="true">
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 300 256" preserveAspectRatio="none">
        <g stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="5 6" fill="none" vectorEffect="non-scaling-stroke">
          <path d="M70 40C120 70 170 60 230 46" vectorEffect="non-scaling-stroke" />
          <path d="M60 180C110 150 120 110 150 120" vectorEffect="non-scaling-stroke" />
          <path d="M240 210C200 180 190 150 160 130" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
      {scattered.map((item) => (
        <span
          key={item.label}
          className={`absolute items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-white px-2 py-1 text-[11px] font-medium text-slate-700 shadow-sm ${item.position}`}
        >
          <AppIcon name={item.icon} className="h-4 w-4" />
          {item.label}
        </span>
      ))}
      <div className="absolute left-1/2 top-1/2 w-40 -translate-x-1/2 -translate-y-1/2 rotate-2 overflow-hidden rounded-md border border-slate-300 bg-white text-[10px] shadow-md">
        <div className="grid grid-cols-3 border-b border-slate-200 bg-emerald-50 font-semibold text-emerald-900">
          <span className="px-1.5 py-0.5">Réf.</span>
          <span className="px-1.5 py-0.5">Qté</span>
          <span className="px-1.5 py-0.5">Stock</span>
        </div>
        {[
          ["A-212", "40", "12"],
          ["B-087", "15", "#REF!"],
          ["C-310", "8", "?"],
        ].map((row) => (
          <div key={row[0]} className="grid grid-cols-3 border-b border-slate-100 last:border-0">
            {row.map((cell) => (
              <span
                key={cell}
                className={`px-1.5 py-0.5 ${cell === "#REF!" ? "bg-rose-100 font-semibold text-rose-700" : "text-slate-600"}`}
              >
                {cell}
              </span>
            ))}
          </div>
        ))}
      </div>
      {["left-[38%] top-[17%]", "left-[30%] top-[62%]", "right-[24%] top-[66%]"].map((position) => (
        <StatusMark key={position} positive={false} className={`absolute h-5 w-5 ${position}`} />
      ))}
    </div>
  );
}

function FlowVisual() {
  return (
    <div className="paper-grid relative h-64 overflow-hidden rounded-2xl border border-[var(--color-border)] p-4" aria-hidden="true">
      <ol className="relative flex items-start justify-between">
        <span className="absolute left-6 right-6 top-5 h-0.5 bg-emerald-400" />
        {flow.map((node) => (
          <li key={node.label} className="relative flex w-14 flex-col items-center gap-1">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-border)] bg-white shadow-sm">
              <AppIcon name={node.icon} className="h-6 w-6" />
            </span>
            <span className="text-[10px] font-semibold text-slate-700">{node.label}</span>
          </li>
        ))}
      </ol>
      <EditorWindow title="Odoo · Factures" className="mt-3 shadow-[0_10px_24px_rgba(15,23,42,0.08)]">
        <ul className="space-y-1 text-[10px]">
          {invoices.map((invoice) => (
            <li key={invoice.ref} className="flex items-center justify-between gap-2">
              <span className="font-medium text-slate-700">{invoice.ref}</span>
              <span className="text-slate-500">{invoice.amount}</span>
              <span className={`rounded px-1.5 py-0.5 font-semibold ${invoice.tone}`}>{invoice.status}</span>
            </li>
          ))}
        </ul>
      </EditorWindow>
      <Sticker tone="blue" rotate="rotate-2" plain className="absolute bottom-3 right-3">
        <AppIcon name="agent" className="h-4 w-4" />
        IA : écart de stock corrigé
      </Sticker>
    </div>
  );
}

function PointList({ points, positive }: { points: string[]; positive: boolean }) {
  return (
    <ul className="mt-5 space-y-2 text-sm text-slate-700">
      {points.map((point) => (
        <li key={point} className="flex items-start gap-2">
          <StatusMark positive={positive} className="mt-0.5" />
          {point}
        </li>
      ))}
    </ul>
  );
}

export function BeforeAfter({ data }: { data: LandingContent["beforeAfter"] }) {
  return (
    <section className="px-4 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading title={data.title} highlight="Après" tone="yellow" />
        <p className="mx-auto mt-4 max-w-2xl text-center text-[var(--color-text-muted)]">
          Le même métier, les mêmes équipes. La différence : des flux connectés au lieu de fichiers qui circulent.
        </p>
        <div className="relative mt-14 grid items-stretch gap-6 md:grid-cols-2 md:gap-10">
          <div className="pointer-events-none absolute -top-12 left-1/2 hidden -translate-x-1/2 items-center gap-1 text-[var(--color-odoo)] md:flex" aria-hidden="true">
            <HandNote className="text-lg">en 6 à 8 semaines</HandNote>
            <HandArrow variant="right" className="h-6 w-16" />
          </div>

          <article className="flex h-full flex-col rounded-3xl border border-[var(--color-border)] bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <Sticker tone="rose">{data.beforeLabel}</Sticker>
              <span className="text-xs text-[var(--color-text-muted)]">Tableurs, mails, messageries</span>
            </div>
            <p className="mt-5 font-[family-name:var(--font-hand)] text-4xl font-bold leading-tight text-[var(--color-odoo)] sm:text-5xl">
              <span className="hl hl-violet">{data.beforeValue}</span>
            </p>
            <p className="mt-3 text-base leading-7 text-[var(--color-text-muted)]">{data.beforeText}</p>
            <div className="mt-6">
              <ChaosVisual />
            </div>
            <PointList points={beforePoints} positive={false} />
          </article>

          <article className="flex h-full flex-col rounded-3xl border border-[var(--color-border)] bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <Sticker tone="emerald" rotate="rotate-2">
                {data.afterLabel}
              </Sticker>
              <span className="text-xs text-[var(--color-text-muted)]">Odoo + n8n + IA</span>
            </div>
            <p className="mt-5 font-[family-name:var(--font-hand)] text-4xl font-bold leading-tight text-[var(--color-text)] sm:text-5xl">
              <span className="hl hl-yellow">{data.afterValue}</span>
            </p>
            <p className="mt-3 text-base leading-7 text-[var(--color-text-muted)]">{data.afterText}</p>
            <div className="mt-6">
              <FlowVisual />
            </div>
            <PointList points={afterPoints} positive />
          </article>
        </div>
      </div>
    </section>
  );
}
