import { AppIcon, type AppIconName } from "@/components/landing/AppIcons";
import { EditorWindow, HandArrow, HandNote, StatusMark, Sticker } from "@/components/landing/Decor";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { HighlightMark, MotionItem, MotionReveal } from "@/components/ui/MotionReveal";
import type { Locale } from "@/i18n/config";
import type { LandingContent } from "@/lib/content";

type BeforeAfterCopy = {
  highlight: string;
  intro: string;
  delay: string;
  beforeTools: string;
  afterTools: string;
  beforePoints: string[];
  afterPoints: string[];
  scattered: string[];
  table: { ref: string; qty: string; stock: string };
  flow: string[];
  invoicesTitle: string;
  invoices: { ref: string; amount: string; status: string }[];
  aiSticker: string;
};

const COPY = {
  fr: {
    highlight: "Après",
    intro: "Le même métier, les mêmes équipes. La différence : des flux connectés au lieu de fichiers qui circulent.",
    delay: "en 6 à 8 semaines",
    beforeTools: "Tableurs, mails, messageries",
    afterTools: "Odoo + n8n + IA",
    beforePoints: ["4 outils qui ne se parlent pas", "Relances et exports faits à la main", "Stock juste... une fois par semaine"],
    afterPoints: ["Une seule source de vérité : Odoo", "Contrôles automatiques par n8n et l'IA", "Tableau de bord à jour en temps réel"],
    scattered: ["devis_v3_FINAL.xlsx", "Relance client (mail)", "WhatsApp : commande ?", "Bon_de_commande.pdf"],
    table: { ref: "Réf.", qty: "Qté", stock: "Stock" },
    flow: ["Commande", "n8n", "Odoo", "Facture"],
    invoicesTitle: "Odoo · Factures",
    invoices: [
      { ref: "FAC/2026/0142", amount: "1 240,00 €", status: "Payée" },
      { ref: "FAC/2026/0141", amount: "860,00 €", status: "Envoyée" },
      { ref: "FAC/2026/0140", amount: "2 115,00 €", status: "Payée" },
    ],
    aiSticker: "IA : écart de stock corrigé",
  },
  en: {
    highlight: "After",
    intro: "Same business, same teams. The difference: connected flows instead of files passed around.",
    delay: "in 6 to 8 weeks",
    beforeTools: "Spreadsheets, emails, messaging apps",
    afterTools: "Odoo + n8n + AI",
    beforePoints: ["4 tools that don't talk to each other", "Follow-ups and exports done by hand", "Accurate stock... once a week"],
    afterPoints: ["A single source of truth: Odoo", "Automated checks by n8n and AI", "Dashboard updated in real time"],
    scattered: ["quote_v3_FINAL.xlsx", "Customer reminder (email)", "WhatsApp: order?", "Purchase_order.pdf"],
    table: { ref: "Ref.", qty: "Qty", stock: "Stock" },
    flow: ["Order", "n8n", "Odoo", "Invoice"],
    invoicesTitle: "Odoo · Invoices",
    invoices: [
      { ref: "INV/2026/0142", amount: "€1,240.00", status: "Paid" },
      { ref: "INV/2026/0141", amount: "€860.00", status: "Sent" },
      { ref: "INV/2026/0140", amount: "€2,115.00", status: "Paid" },
    ],
    aiSticker: "AI: stock discrepancy fixed",
  },
} satisfies Record<Locale, BeforeAfterCopy>;

const scatteredLayout: { icon: AppIconName; position: string }[] = [
  { icon: "accounting", position: "flex left-3 top-4 -rotate-6" },
  { icon: "helpdesk", position: "hidden sm:flex right-3 top-6 rotate-3" },
  { icon: "whatsapp", position: "flex bottom-4 left-3 rotate-2 sm:left-4" },
  { icon: "invoice", position: "hidden sm:flex bottom-4 right-4 -rotate-3" },
];

const flowIcons: AppIconName[] = ["whatsapp", "workflow", "sales", "invoice"];

const invoiceTones = ["bg-emerald-100 text-emerald-800", "bg-blue-100 text-blue-800", "bg-emerald-100 text-emerald-800"];

function ChaosVisual({ t }: { t: BeforeAfterCopy }) {
  const scattered = scatteredLayout.map((layout, index) => ({ ...layout, label: t.scattered[index] }));
  return (
    <div className="paper-grid relative h-64 overflow-hidden rounded-2xl border border-[var(--color-border)]" aria-hidden="true">
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 300 256" preserveAspectRatio="none">
        <g stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="5 6" fill="none" vectorEffect="non-scaling-stroke">
          <path d="M70 40C120 70 170 60 230 46" vectorEffect="non-scaling-stroke" />
          <path d="M60 180C110 150 120 110 150 120" vectorEffect="non-scaling-stroke" />
          <path d="M240 210C200 180 190 150 160 130" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
      {scattered.map((item, index) => (
        <MotionReveal
          as="span"
          variant="scale"
          delay={350 + index * 140}
          key={item.label}
          className={`absolute items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-white px-2 py-1 text-[11px] font-medium text-slate-700 shadow-sm ${item.position}`}
        >
          <AppIcon name={item.icon} className="h-4 w-4" />
          {item.label}
        </MotionReveal>
      ))}
      <div className="absolute left-1/2 top-1/2 w-40 -translate-x-1/2 -translate-y-1/2 rotate-2 overflow-hidden rounded-md border border-slate-300 bg-white text-[10px] shadow-md">
        <div className="grid grid-cols-3 border-b border-slate-200 bg-emerald-50 font-semibold text-emerald-900">
          <span className="px-1.5 py-0.5">{t.table.ref}</span>
          <span className="px-1.5 py-0.5">{t.table.qty}</span>
          <span className="px-1.5 py-0.5">{t.table.stock}</span>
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

function FlowVisual({ t }: { t: BeforeAfterCopy }) {
  const flow = flowIcons.map((icon, index) => ({ icon, label: t.flow[index] }));
  const invoices = t.invoices.map((invoice, index) => ({ ...invoice, tone: invoiceTones[index] }));
  return (
    <div className="paper-grid relative h-64 overflow-hidden rounded-2xl border border-[var(--color-border)] p-4" aria-hidden="true">
      <MotionReveal as="ol" stagger={0.14} delay={300} className="relative flex items-start justify-between">
        <MotionItem as="span" variant="grow" className="absolute left-6 right-6 top-5 h-0.5 origin-left bg-emerald-400">
          {null}
        </MotionItem>
        {flow.map((node) => (
          <MotionItem as="li" variant="scale" key={node.label} className="relative flex w-14 flex-col items-center gap-1">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-border)] bg-white shadow-sm">
              <AppIcon name={node.icon} className="h-6 w-6" />
            </span>
            <span className="text-[10px] font-semibold text-slate-700">{node.label}</span>
          </MotionItem>
        ))}
      </MotionReveal>
      <EditorWindow title={t.invoicesTitle} className="mt-3 shadow-[0_10px_24px_rgba(15,23,42,0.08)]">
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
      <MotionReveal as="span" variant="scale" delay={1100} className="absolute bottom-3 right-3 inline-flex">
        <Sticker tone="blue" rotate="rotate-2" plain>
          <AppIcon name="agent" className="h-4 w-4" />
          {t.aiSticker}
        </Sticker>
      </MotionReveal>
    </div>
  );
}

function PointList({ points, positive }: { points: string[]; positive: boolean }) {
  return (
    <MotionReveal as="ul" stagger={0.1} delay={500} className="mt-5 space-y-2 text-sm text-slate-700">
      {points.map((point) => (
        <MotionItem as="li" variant={positive ? "right" : "left"} key={point} className="flex items-start gap-2">
          <StatusMark positive={positive} className="mt-0.5" />
          {point}
        </MotionItem>
      ))}
    </MotionReveal>
  );
}

export function BeforeAfter({ data, locale }: { data: LandingContent["beforeAfter"]; locale: Locale }) {
  const t = COPY[locale];
  return (
    <section className="px-4 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading title={data.title} highlight={t.highlight} tone="yellow" />
        <p className="mx-auto mt-4 max-w-2xl text-center text-[var(--color-text-muted)]">{t.intro}</p>
        <div className="relative mt-14 grid items-stretch gap-6 md:grid-cols-2 md:gap-10">
          <div className="pointer-events-none absolute -top-12 left-1/2 hidden -translate-x-1/2 items-center gap-1 text-[var(--color-odoo)] md:flex" aria-hidden="true">
            <HandNote className="text-lg">{t.delay}</HandNote>
            <HandArrow variant="right" className="h-6 w-16" />
          </div>

          <MotionReveal
            as="article"
            variant="left"
            className="flex h-full flex-col rounded-3xl border border-[var(--color-border)] bg-white p-6 shadow-[var(--shadow-card)] sm:p-8"
          >
            <div className="flex items-center justify-between gap-3">
              <Sticker tone="rose">{data.beforeLabel}</Sticker>
              <span className="text-xs text-[var(--color-text-muted)]">{t.beforeTools}</span>
            </div>
            <p className="mt-5 font-[family-name:var(--font-hand)] text-4xl font-bold leading-tight text-[var(--color-odoo)] sm:text-5xl">
              <HighlightMark tone="violet" delay={0.6}>
                {data.beforeValue}
              </HighlightMark>
            </p>
            <p className="mt-3 text-base leading-7 text-[var(--color-text-muted)]">{data.beforeText}</p>
            <div className="mt-6">
              <ChaosVisual t={t} />
            </div>
            <PointList points={t.beforePoints} positive={false} />
          </MotionReveal>

          <MotionReveal
            as="article"
            variant="right"
            delay={120}
            className="flex h-full flex-col rounded-3xl border border-[var(--color-border)] bg-white p-6 shadow-[var(--shadow-card)] sm:p-8"
          >
            <div className="flex items-center justify-between gap-3">
              <Sticker tone="emerald" rotate="rotate-2">
                {data.afterLabel}
              </Sticker>
              <span className="text-xs text-[var(--color-text-muted)]">{t.afterTools}</span>
            </div>
            <p className="mt-5 font-[family-name:var(--font-hand)] text-4xl font-bold leading-tight text-[var(--color-text)] sm:text-5xl">
              <HighlightMark tone="yellow" delay={0.7}>
                {data.afterValue}
              </HighlightMark>
            </p>
            <p className="mt-3 text-base leading-7 text-[var(--color-text-muted)]">{data.afterText}</p>
            <div className="mt-6">
              <FlowVisual t={t} />
            </div>
            <PointList points={t.afterPoints} positive />
          </MotionReveal>
        </div>
      </div>
    </section>
  );
}
