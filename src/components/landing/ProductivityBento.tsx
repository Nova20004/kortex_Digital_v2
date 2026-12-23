import type { CSSProperties, ReactNode } from "react";
import { AppIcon, type AppIconName } from "@/components/landing/AppIcons";
import { HandNote, Sticker } from "@/components/landing/Decor";
import { OneClickApproval } from "@/components/landing/OneClickApproval";
import { AnimatedCounter, DrawPath, MotionItem, MotionReveal } from "@/components/ui/MotionReveal";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

type KanbanCard = { ref: string; client: string; amount: string; tag?: string };
type KanbanColumn = {
  title: string;
  count: number;
  progress: string[];
  chip: string;
  cards: KanbanCard[];
  hideOnMobile?: boolean;
};
type WorkflowNode = { label: string; icon: AppIconName; x: number; y: number; tile: string };
type Kpi = { value: number; suffix: string; label: string; tone: string };
type CardCopy = { label: string; title: string; text: string; note?: string };

type BentoCopy = {
  kanban: KanbanColumn[];
  workflowNodes: WorkflowNode[];
  kpis: Kpi[];
  cockpitTitle: string;
  synced: string;
  whatsappImported: string;
  now: string;
  lowStock: string;
  stockAlert: string;
  salesChannel: string;
  quoteApproved: string;
  latency: string;
  latencyValue: string;
  execution: string;
  executionDetails: string;
  roiTitle: string;
  aiReport: string;
  aiAgent: string;
  before: string;
  after: string;
  headingStart: string;
  headingEnd: string;
  intro: string;
  cockpit: CardCopy;
  realtime: CardCopy;
  workflows: CardCopy;
  agents: CardCopy;
};

const COPY = {
  fr: {
    kanban: [
      {
        title: "Devis envoyé",
        count: 4,
        progress: ["w-2/5 bg-blue-400", "w-1/5 bg-slate-200"],
        chip: "bg-blue-50 text-blue-700 ring-blue-200",
        cards: [
          { ref: "S00142", client: "Négoce Duval", amount: "4 280 €", tag: "Devis envoyé" },
          { ref: "S00145", client: "Atelier Morel", amount: "1 960 €" },
          { ref: "S00148", client: "Maison Ferrand", amount: "860 €" },
        ],
      },
      {
        title: "Stock réservé",
        count: 3,
        progress: ["w-3/5 bg-amber-400", "w-1/5 bg-emerald-400"],
        chip: "bg-amber-50 text-amber-800 ring-amber-200",
        cards: [
          { ref: "S00139", client: "Bati Sud", amount: "7 140 €", tag: "Stock réservé" },
          { ref: "S00137", client: "Cartonnage SA", amount: "2 410 €" },
          { ref: "S00135", client: "Négoce Duval", amount: "5 020 €", tag: "Livraison jeudi" },
        ],
      },
      {
        title: "Facturé",
        count: 6,
        progress: ["w-4/5 bg-emerald-400"],
        chip: "bg-emerald-50 text-emerald-700 ring-emerald-200",
        hideOnMobile: true,
        cards: [
          { ref: "INV/0412", client: "Groupe Lenoir", amount: "12 300 €", tag: "Facturé" },
          { ref: "INV/0411", client: "Négoce Duval", amount: "3 880 €" },
          { ref: "INV/0409", client: "Bati Sud", amount: "6 450 €", tag: "Payé" },
        ],
      },
    ],
    workflowNodes: [
      { label: "Webhook", icon: "website", x: 12, y: 28, tile: "bg-white text-slate-700" },
      { label: "Odoo ERP", icon: "accounting", x: 38, y: 72, tile: "bg-[var(--color-odoo)] text-white" },
      { label: "Agent IA", icon: "agent", x: 62, y: 28, tile: "bg-white text-emerald-600" },
      { label: "Facture PDF", icon: "invoice", x: 88, y: 72, tile: "bg-white text-blue-600" },
    ],
    kpis: [
      { value: 0, suffix: "", label: "double saisie", tone: "text-[var(--color-odoo)]" },
      { value: -60, suffix: " %", label: "temps admin", tone: "text-emerald-600" },
      { value: 100, suffix: " %", label: "traçable", tone: "text-blue-600" },
    ],
    cockpitTitle: "Odoo · Ventes / Commandes synchronisées",
    synced: "Synchronisé",
    whatsappImported: "+3 commandes WhatsApp importées",
    now: "maintenant",
    lowStock: "Stock bas",
    stockAlert: "Carton A-212 : 12 u. restantes. Commander 200 u. chez Cartonnage SA ?",
    salesChannel: "#ventes",
    quoteApproved: "Devis S00142 validé",
    latency: "Latence",
    latencyValue: "< 1.2 s",
    execution: "Exécution #4812",
    executionDetails: "4 nœuds · 0,9 s · succès",
    roiTitle: "Pilotage · Temps administratif (h / semaine)",
    aiReport: "Rapport IA envoyé lundi 8 h",
    aiAgent: "Agent IA",
    before: "avant : 40 h",
    after: "16 h",
    headingStart: "Optimisé pour la",
    headingEnd: "productivité",
    intro:
      "Un cockpit Odoo unique, des workflows qui tournent seuls et des agents IA qui préparent le travail : vos équipes ne ressaisissent plus rien.",
    cockpit: {
      label: "Odoo ERP",
      title: "Un cockpit Odoo unifié",
      text: "Devis, stock et facturation avancent dans la même vue, sans export ni tableur parallèle.",
      note: "tout au même endroit",
    },
    realtime: {
      label: "Temps réel",
      title: "Exécution en temps réel",
      text: "Les alertes arrivent sur WhatsApp ou Slack, la décision se prend en un clic.",
    },
    workflows: {
      label: "n8n / Make",
      title: "Des workflows sans friction",
      text: "Chaque événement déclenche la bonne chaîne, de la réception à la facture.",
      note: "zéro copier-coller",
    },
    agents: {
      label: "Agents IA",
      title: "Agents IA et pilotage du ROI",
      text: "Les agents préparent les rapports, vous suivez le temps gagné semaine après semaine.",
    },
  },
  en: {
    kanban: [
      {
        title: "Quote sent",
        count: 4,
        progress: ["w-2/5 bg-blue-400", "w-1/5 bg-slate-200"],
        chip: "bg-blue-50 text-blue-700 ring-blue-200",
        cards: [
          { ref: "S00142", client: "Négoce Duval", amount: "€4,280", tag: "Quote sent" },
          { ref: "S00145", client: "Atelier Morel", amount: "€1,960" },
          { ref: "S00148", client: "Maison Ferrand", amount: "€860" },
        ],
      },
      {
        title: "Stock reserved",
        count: 3,
        progress: ["w-3/5 bg-amber-400", "w-1/5 bg-emerald-400"],
        chip: "bg-amber-50 text-amber-800 ring-amber-200",
        cards: [
          { ref: "S00139", client: "Bati Sud", amount: "€7,140", tag: "Stock reserved" },
          { ref: "S00137", client: "Cartonnage SA", amount: "€2,410" },
          { ref: "S00135", client: "Négoce Duval", amount: "€5,020", tag: "Delivery Thursday" },
        ],
      },
      {
        title: "Invoiced",
        count: 6,
        progress: ["w-4/5 bg-emerald-400"],
        chip: "bg-emerald-50 text-emerald-700 ring-emerald-200",
        hideOnMobile: true,
        cards: [
          { ref: "INV/0412", client: "Groupe Lenoir", amount: "€12,300", tag: "Invoiced" },
          { ref: "INV/0411", client: "Négoce Duval", amount: "€3,880" },
          { ref: "INV/0409", client: "Bati Sud", amount: "€6,450", tag: "Paid" },
        ],
      },
    ],
    workflowNodes: [
      { label: "Webhook", icon: "website", x: 12, y: 28, tile: "bg-white text-slate-700" },
      { label: "Odoo ERP", icon: "accounting", x: 38, y: 72, tile: "bg-[var(--color-odoo)] text-white" },
      { label: "AI agent", icon: "agent", x: 62, y: 28, tile: "bg-white text-emerald-600" },
      { label: "PDF invoice", icon: "invoice", x: 88, y: 72, tile: "bg-white text-blue-600" },
    ],
    kpis: [
      { value: 0, suffix: "", label: "double entry", tone: "text-[var(--color-odoo)]" },
      { value: -60, suffix: "%", label: "admin time", tone: "text-emerald-600" },
      { value: 100, suffix: "%", label: "traceable", tone: "text-blue-600" },
    ],
    cockpitTitle: "Odoo · Sales / Synced orders",
    synced: "Synced",
    whatsappImported: "+3 WhatsApp orders imported",
    now: "now",
    lowStock: "Low stock",
    stockAlert: "Box A-212: 12 units left. Order 200 units from Cartonnage SA?",
    salesChannel: "#sales",
    quoteApproved: "Quote S00142 approved",
    latency: "Latency",
    latencyValue: "< 1.2 s",
    execution: "Execution #4812",
    executionDetails: "4 nodes · 0.9 s · success",
    roiTitle: "Dashboard · Admin time (h / week)",
    aiReport: "AI report sent Monday 8 am",
    aiAgent: "AI agent",
    before: "before: 40 h",
    after: "16 h",
    headingStart: "Built for",
    headingEnd: "productivity",
    intro:
      "A single Odoo cockpit, workflows that run on their own and AI agents that prepare the work: your teams never re-key anything again.",
    cockpit: {
      label: "Odoo ERP",
      title: "A unified Odoo cockpit",
      text: "Quotes, stock and invoicing move forward in the same view, with no exports or side spreadsheets.",
      note: "all in one place",
    },
    realtime: {
      label: "Real time",
      title: "Real-time execution",
      text: "Alerts land in WhatsApp or Slack, and decisions take a single click.",
    },
    workflows: {
      label: "n8n / Make",
      title: "Frictionless workflows",
      text: "Every event triggers the right chain, from order intake to invoice.",
      note: "zero copy-paste",
    },
    agents: {
      label: "AI agents",
      title: "AI agents and ROI tracking",
      text: "Agents prepare the reports, you track the time saved week after week.",
    },
  },
} satisfies Record<Locale, BentoCopy>;

const speedLines = [
  { d: "M560 14H900", color: "#FBBF24", width: 8, delay: 250 },
  { d: "M140 24H330", color: "#F59E0B", width: 5, delay: 350 },
  { d: "M870 72H990", color: "#F59E0B", width: 6, delay: 450 },
  { d: "M12 96H118", color: "#FBBF24", width: 8, delay: 400 },
  { d: "M20 150H180", color: "#FBBF24", width: 7, delay: 550 },
  { d: "M820 146H960", color: "#F59E0B", width: 5, delay: 600 },
];

const workflowPaths = [
  "M12 16.8C25 16.8 25 43.2 38 43.2",
  "M38 43.2C50 43.2 50 16.8 62 16.8",
  "M62 16.8C75 16.8 75 43.2 88 43.2",
];

const chartPoints = [
  [10, 20],
  [50, 26],
  [90, 33],
  [130, 40],
  [170, 52],
  [210, 60],
  [250, 66],
  [290, 68],
];
const chartLine = chartPoints.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x} ${y}`).join("");

function withVars(vars: Record<string, string>) {
  return vars as CSSProperties;
}

function WindowBar({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex items-center gap-1.5 border-b border-[var(--color-border)] bg-slate-50 px-3 py-2">
      <span className="h-2 w-2 rounded-full bg-rose-300" aria-hidden="true" />
      <span className="h-2 w-2 rounded-full bg-amber-300" aria-hidden="true" />
      <span className="h-2 w-2 rounded-full bg-emerald-300" aria-hidden="true" />
      <span className="ml-2 truncate text-[11px] font-medium text-[var(--color-text-muted)]">{title}</span>
      {children && <span className="ml-auto shrink-0">{children}</span>}
    </div>
  );
}

function LiveDot({ className }: { className?: string }) {
  return (
    <span className={cn("relative flex h-2 w-2", className)} aria-hidden="true">
      <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-70 motion-safe:animate-ping" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
    </span>
  );
}

function BentoCard({
  index,
  span,
  label,
  tone,
  title,
  text,
  note,
  children,
}: {
  index: number;
  span: string;
  label: string;
  tone: "violet" | "blue" | "emerald" | "yellow";
  title: string;
  text: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <MotionItem as="li" variant={index % 2 === 0 ? "rise" : "tilt"} hover className={span}>
      <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-[var(--color-border)] bg-white p-6 shadow-[var(--shadow-card)] transition-shadow duration-500 ease-[var(--ease-ae)] hover:shadow-[0_26px_60px_rgba(15,23,42,0.10)]">
        <div className="flex items-start justify-between gap-3">
          <Sticker tone={tone} rotate="-rotate-2">
            {label}
          </Sticker>
          {note && (
            <span aria-hidden="true" className="hidden rotate-2 sm:block">
              <HandNote className="text-lg text-[var(--color-blue)]">{note}</HandNote>
            </span>
          )}
        </div>
        <h3 className="mt-4 font-[family-name:var(--font-display)] text-xl font-bold tracking-tight text-[var(--color-text)] sm:text-2xl">
          {title}
        </h3>
        <p className="mt-1.5 text-sm leading-6 text-[var(--color-text-muted)]">{text}</p>
        <div className="mt-6 flex flex-1 flex-col">{children}</div>
      </article>
    </MotionItem>
  );
}

function CockpitVisual({ t }: { t: BentoCopy }) {
  return (
    <div className="relative flex flex-1 flex-col">
      <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-white shadow-[0_18px_40px_rgba(15,23,42,0.10)] transition duration-700 ease-[var(--ease-ae)] group-hover:-translate-y-1 group-hover:shadow-[0_26px_50px_rgba(15,23,42,0.14)]">
        <WindowBar title={t.cockpitTitle}>
          <span className="flex items-center gap-1.5 text-[10px] font-semibold text-emerald-700">
            <LiveDot />
            {t.synced}
          </span>
        </WindowBar>
        <div className="grid flex-1 grid-cols-2 gap-3 bg-slate-50/70 p-3 sm:grid-cols-3">
          {t.kanban.map((column, columnIndex) => (
            <div key={column.title} className={cn("min-w-0", column.hideOnMobile && "hidden sm:block")}>
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-800">
                <span className="truncate">{column.title}</span>
                <span className="text-slate-400">{column.count}</span>
              </div>
              <div className="mt-1.5 flex h-1 gap-0.5 overflow-hidden rounded-full bg-slate-200/70">
                {column.progress.map((bar) => (
                  <span key={bar} className={cn("h-full rounded-full", bar)} />
                ))}
              </div>
              <div className="mt-2 space-y-2">
                {column.cards.map((card, cardIndex) => (
                  <div
                    key={card.ref}
                    className="rounded-lg bg-white p-2.5 ring-1 ring-slate-200/80 transition duration-500 ease-[var(--ease-ae)] group-hover:-translate-y-0.5"
                    style={{ transitionDelay: `${columnIndex * 60 + cardIndex * 40}ms` }}
                  >
                    <p className="truncate text-[11px] font-bold text-slate-900">{card.ref}</p>
                    <p className="truncate text-[10px] text-slate-500">{card.client}</p>
                    <div className="mt-1.5 flex items-center justify-between gap-1">
                      {card.tag ? (
                        <span className={cn("truncate rounded-md px-1.5 py-0.5 text-[9px] font-semibold ring-1", column.chip)}>
                          {card.tag}
                        </span>
                      ) : (
                        <span className="h-1.5 w-10 rounded-full bg-slate-100" aria-hidden="true" />
                      )}
                      <span className="shrink-0 text-[10px] font-semibold text-slate-700">{card.amount}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <span className="absolute -bottom-3 right-4 hidden rotate-2 items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 shadow-[0_12px_28px_rgba(15,23,42,0.12)] ring-1 ring-slate-200 transition duration-700 ease-[var(--ease-ae)] group-hover:-translate-y-1 group-hover:rotate-0 sm:flex">
        <AppIcon name="whatsapp" className="h-3.5 w-3.5 text-emerald-600" />
        {t.whatsappImported}
      </span>
    </div>
  );
}

function RealtimeVisual({ t }: { t: BentoCopy }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4">
      <div className="relative w-full max-w-[260px] rounded-[2rem] border-[6px] border-slate-900 bg-slate-100 px-3 pb-4 pt-2 shadow-[0_22px_45px_rgba(15,23,42,0.18)] transition duration-700 ease-[var(--ease-ae)] group-hover:-translate-y-1 group-hover:-rotate-1">
        <div className="mx-auto h-1.5 w-14 rounded-full bg-slate-900/80" aria-hidden="true" />
        <div className="mt-2 flex items-center justify-between px-1 text-[10px] font-semibold text-slate-500" aria-hidden="true">
          <span>9:41</span>
          <span className="flex items-end gap-0.5">
            <span className="h-1.5 w-0.5 rounded-full bg-slate-500" />
            <span className="h-2 w-0.5 rounded-full bg-slate-500" />
            <span className="h-2.5 w-0.5 rounded-full bg-slate-500" />
          </span>
        </div>

        <div className="mt-3 rounded-2xl bg-white p-3 shadow-[0_8px_20px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
              <AppIcon name="whatsapp" className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-bold text-slate-900">Kortex Bot</p>
              <p className="text-[10px] text-slate-400">{t.now}</p>
            </div>
            <span className="ml-auto rounded-md bg-rose-50 px-1.5 py-0.5 text-[9px] font-semibold text-rose-700 ring-1 ring-rose-200">
              {t.lowStock}
            </span>
          </div>
          <p className="mt-2 text-[11px] leading-snug text-slate-600">{t.stockAlert}</p>
          <OneClickApproval />
        </div>

        <div className="mx-2 mt-2 flex items-center gap-2 rounded-xl bg-white/80 p-2 opacity-80 ring-1 ring-slate-200/70 transition duration-700 ease-[var(--ease-ae)] group-hover:translate-x-1">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-violet-50 text-[var(--color-odoo)]">
            <AppIcon name="sales" className="h-3 w-3" />
          </span>
          <p className="truncate text-[10px] text-slate-600">
            <span className="font-semibold text-slate-800">{t.salesChannel}</span> · {t.quoteApproved}
          </p>
        </div>
      </div>

      <div className="flex w-full max-w-[260px] items-center gap-3 text-[11px] font-semibold text-slate-600">
        <span className="shrink-0">{t.latency}</span>
        <span className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
          <span className="ae-latency absolute inset-0 rounded-full bg-gradient-to-r from-emerald-300 to-emerald-500" />
        </span>
        <span className="shrink-0 rounded-md bg-emerald-50 px-1.5 py-0.5 font-mono text-[10px] text-emerald-700 ring-1 ring-emerald-200">
          {t.latencyValue}
        </span>
      </div>
    </div>
  );
}

function WorkflowVisual({ t }: { t: BentoCopy }) {
  return (
    <div className="mt-auto rounded-2xl bg-slate-50/80 p-3 ring-1 ring-slate-100">
      <div className="relative aspect-[5/3] w-full">
        <svg viewBox="0 0 100 60" className="absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
          {workflowPaths.map((d, i) => (
            <DrawPath
              key={`base-${d}`}
              d={d}
              stroke="#CBD5E1"
              strokeWidth={0.6}
              strokeLinecap="round"
              delay={0.3 + i * 0.22}
              duration={0.9}
            />
          ))}
          {workflowPaths.map((d, i) => (
            <path
              key={`pulse-${d}`}
              d={d}
              pathLength={100}
              stroke={i === 1 ? "#10B981" : "#3B82F6"}
              strokeWidth={1.3}
              strokeLinecap="round"
              className="ae-pulse drop-shadow-[0_0_3px_rgba(59,130,246,0.7)]"
              style={withVars({ "--pulse-delay": `${1200 + i * 900}ms` })}
            />
          ))}
        </svg>
        {t.workflowNodes.map((node, i) => (
          <div
            key={node.label}
            className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
            style={{ left: `${node.x}%`, top: `${node.y}%` }}
          >
            <span
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-xl shadow-[0_8px_18px_rgba(15,23,42,0.10)] ring-1 ring-slate-200 transition duration-500 ease-[var(--ease-ae)] group-hover:-translate-y-1 sm:h-11 sm:w-11",
                node.tile,
              )}
              style={{ transitionDelay: `${i * 60}ms` }}
            >
              <AppIcon name={node.icon} className="h-5 w-5" />
            </span>
            <span className="absolute top-full mt-1 whitespace-nowrap text-[10px] font-semibold text-slate-700 sm:text-[11px]">
              {node.label}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-3 flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-[11px] text-slate-600 ring-1 ring-slate-200/80">
        <LiveDot />
        <span className="truncate">
          <span className="font-semibold text-slate-800">{t.execution}</span> · {t.executionDetails}
        </span>
      </p>
    </div>
  );
}

function RoiVisual({ t }: { t: BentoCopy }) {
  return (
    <div className="mt-auto rounded-2xl border border-[var(--color-border)] bg-white shadow-[0_18px_40px_rgba(15,23,42,0.08)]">
      <WindowBar title={t.roiTitle}>
        <span className="flex items-center gap-1.5 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
          <AppIcon name="agent" className="h-3 w-3" />
          <span className="hidden sm:inline">{t.aiReport}</span>
          <span className="sm:hidden">{t.aiAgent}</span>
        </span>
      </WindowBar>
      <div className="p-4">
        <div className="relative">
          <svg viewBox="0 0 300 110" className="h-auto w-full overflow-visible" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id="bento-roi-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[20, 50, 80].map((y) => (
              <line key={y} x1="0" x2="300" y1={y} y2={y} stroke="#F1F5F9" strokeWidth="1" />
            ))}
            <line x1="10" x2="290" y1="20" y2="20" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3 4" />
            <text x="290" y="14" textAnchor="end" fontSize="7" className="fill-slate-400 font-medium">
              {t.before}
            </text>
            <path d={`${chartLine}L290 100L10 100Z`} fill="url(#bento-roi-area)" />
            <DrawPath
              d={chartLine}
              stroke="#10B981"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              delay={0.35}
              duration={1.6}
            />
            <circle cx="290" cy="68" r="4" fill="#fff" stroke="#10B981" strokeWidth="2.5" />
          </svg>
          <span className="absolute right-0 top-[38%] rounded-md bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-sm transition duration-500 ease-[var(--ease-ae)] group-hover:-translate-y-1">
            {t.after}
          </span>
        </div>
        <dl className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
          {t.kpis.map((kpi, i) => (
            <div
              key={kpi.label}
              className="rounded-xl bg-slate-50 px-2 py-2.5 text-center ring-1 ring-slate-100 transition duration-500 ease-[var(--ease-ae)] group-hover:-translate-y-0.5 sm:px-3"
              style={{ transitionDelay: `${i * 60}ms` }}
            >
              <dt className="sr-only">{kpi.label}</dt>
              <dd className={cn("font-[family-name:var(--font-display)] text-lg font-extrabold sm:text-2xl", kpi.tone)}>
                <AnimatedCounter value={kpi.value} suffix={kpi.suffix} duration={1.4} />
              </dd>
              <dd className="mt-0.5 text-[10px] font-medium text-slate-500 sm:text-xs">{kpi.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

export function ProductivityBento({ locale }: { locale: Locale }) {
  const t = COPY[locale];

  return (
    <section id="productivite" aria-labelledby="productivite-title" className="px-4 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <MotionReveal variant="fade" className="relative pt-6 text-center lg:pt-10">
          <svg
            viewBox="0 0 1000 170"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 top-0 hidden h-[170px] w-full lg:block"
            fill="none"
            aria-hidden="true"
          >
            {speedLines.map((line) => (
              <DrawPath
                key={line.d}
                d={line.d}
                stroke={line.color}
                strokeWidth={line.width}
                strokeLinecap="round"
                delay={line.delay / 1000}
                duration={0.9}
              />
            ))}
          </svg>

          <h2
            id="productivite-title"
            className="relative font-[family-name:var(--font-hand)] text-5xl font-bold leading-[0.98] text-[var(--color-text)] sm:text-6xl lg:text-[74px]"
          >
            <MotionReveal as="span" variant="mask" className="inline-block">
              {t.headingStart}
            </MotionReveal>{" "}
            <span className="relative inline-block">
              <MotionReveal as="span" variant="mask" delay={120} className="inline-block">
                {t.headingEnd}
              </MotionReveal>
              <svg
                viewBox="0 0 200 14"
                preserveAspectRatio="none"
                className="pointer-events-none absolute -bottom-2 left-0 h-3 w-full sm:-bottom-3 sm:h-4"
                fill="none"
                aria-hidden="true"
              >
                <DrawPath
                  d="M4 9C50 3 120 3 196 8"
                  stroke="#F59E0B"
                  strokeWidth="5"
                  strokeLinecap="round"
                  delay={0.65}
                />
              </svg>
            </span>
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-base text-[var(--color-text-muted)] sm:text-lg">{t.intro}</p>
        </MotionReveal>

        <MotionReveal as="ul" stagger={0.09} className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <BentoCard index={0} span="lg:col-span-7" tone="violet" {...t.cockpit}>
            <CockpitVisual t={t} />
          </BentoCard>
          <BentoCard index={1} span="lg:col-span-5" tone="emerald" {...t.realtime}>
            <RealtimeVisual t={t} />
          </BentoCard>
          <BentoCard index={2} span="lg:col-span-5" tone="blue" {...t.workflows}>
            <WorkflowVisual t={t} />
          </BentoCard>
          <BentoCard index={3} span="lg:col-span-7" tone="yellow" {...t.agents}>
            <RoiVisual t={t} />
          </BentoCard>
        </MotionReveal>
      </div>
    </section>
  );
}
