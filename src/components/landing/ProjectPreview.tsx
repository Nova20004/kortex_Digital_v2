import { AppIcon, type AppIconName } from "@/components/landing/AppIcons";
import type { Locale } from "@/i18n/config";
import type { LandingProject } from "@/lib/content";

type KanbanCard = { title: string; client: string; time: string; tags?: string[]; late?: string; status: "ok" | "warn" | "idle" };
type KanbanColumn = { name: string; count: number; progress: [number, number]; cards: KanbanCard[] };
type TableRow = { ref: string; product: string; qty: string; date: string; state: string; tone: string };
type FlowNode = { label: string; icon: AppIconName; tone: string };
type FeedItem = { author: string; initials: string; time: string; text: string; tone: string };

type Preview =
  | { kind: "kanban"; title: string; columns: KanbanColumn[]; notes: [string, string] }
  | { kind: "table"; title: string; rows: TableRow[]; notes: [string, string] }
  | { kind: "flow"; title: string; nodes: FlowNode[]; feed: FeedItem[]; notes: [string, string] };

type PreviewCopy = {
  previews: Record<string, Preview>;
  fallback: {
    kanbanTitle: string;
    kanbanNotes: [string, string];
    inProgress: string;
    done: string;
    client: string;
    goLive: string;
    flowTitle: string;
    flowNotes: [string, string];
    trigger: string;
    aiAgent: string;
    triggered: string;
    recordCreated: string;
  };
  table: { ref: string; product: string; qty: string; date: string; state: string };
  nodeTrigger: string;
  nodeDone: string;
};

const frPreviews: Record<string, Preview> = {
  "negoce-b2b-odoo": {
    kind: "kanban",
    title: "Ventes · Commandes",
    notes: ["statut synchronisé", "stock vérifié"],
    columns: [
      {
        name: "À préparer",
        count: 3,
        progress: [45, 30],
        cards: [
          { title: "SO-0142 · 40 cartons", client: "Négoce Duval", time: "16:00", tags: ["Express"], late: "Livraison jeudi", status: "warn" },
          { title: "SO-0139 · Palette mixte", client: "Bati Pro", time: "08:00", status: "idle" },
        ],
      },
      {
        name: "Livré & facturé",
        count: 2,
        progress: [70, 30],
        cards: [
          { title: "SO-0131 · 12 rouleaux", client: "Atelier Morel", time: "02:00", tags: ["Facturé", "Payé"], status: "ok" },
          { title: "SO-0128 · Réassort", client: "Négoce Duval", time: "01:00", status: "ok" },
        ],
      },
    ],
  },
  "atelier-production-odoo": {
    kind: "table",
    title: "Fabrication · Ordres de fabrication",
    notes: ["retard détecté", "lié à la vente"],
    rows: [
      { ref: "OF/0418", product: "Châssis T-200", qty: "24", date: "23/12", state: "En cours", tone: "bg-amber-100 text-amber-800" },
      { ref: "OF/0417", product: "Panneau acier", qty: "60", date: "22/12", state: "Terminé", tone: "bg-emerald-100 text-emerald-800" },
      { ref: "OF/0416", product: "Support mural", qty: "120", date: "21/12", state: "En retard", tone: "bg-rose-100 text-rose-700" },
      { ref: "OF/0415", product: "Châssis T-100", qty: "18", date: "20/12", state: "Terminé", tone: "bg-emerald-100 text-emerald-800" },
    ],
  },
  "whatsapp-n8n-commandes": {
    kind: "flow",
    title: "n8n · whatsapp_vers_devis",
    notes: ["0 copier-coller", "devis en 40 s"],
    nodes: [
      { label: "WhatsApp", icon: "whatsapp", tone: "text-emerald-600" },
      { label: "Agent IA", icon: "agent", tone: "text-indigo-600" },
      { label: "Odoo Ventes", icon: "sales", tone: "text-[var(--color-odoo)]" },
    ],
    feed: [
      { author: "Client", initials: "CL", time: "09:12", text: "40 cartons A-212 pour jeudi ?", tone: "bg-emerald-50" },
      { author: "Agent IA", initials: "IA", time: "09:12", text: "Réf. et quantité extraites, stock OK.", tone: "bg-blue-50" },
      { author: "Odoo", initials: "OD", time: "09:13", text: "Devis SO-0142 créé et envoyé.", tone: "bg-[#f6eef4]" },
    ],
  },
  "agent-ia-support-odoo": {
    kind: "flow",
    title: "n8n · support_niveau_1",
    notes: ["réponse en 1 min", "escalade si doute"],
    nodes: [
      { label: "Ticket", icon: "mail", tone: "text-sky-600" },
      { label: "Agent IA", icon: "agent", tone: "text-indigo-600" },
      { label: "Odoo Assistance", icon: "helpdesk", tone: "text-[var(--color-odoo)]" },
    ],
    feed: [
      { author: "Client", initials: "CL", time: "14:02", text: "Où en est ma commande SO-0131 ?", tone: "bg-emerald-50" },
      { author: "Agent IA", initials: "IA", time: "14:03", text: "Expédiée hier, suivi envoyé par e-mail.", tone: "bg-blue-50" },
      { author: "Odoo", initials: "OD", time: "14:03", text: "Ticket #812 résolu automatiquement.", tone: "bg-[#f6eef4]" },
    ],
  },
};

const enPreviews: Record<string, Preview> = {
  "negoce-b2b-odoo": {
    kind: "kanban",
    title: "Sales · Orders",
    notes: ["status synced", "stock checked"],
    columns: [
      {
        name: "To prepare",
        count: 3,
        progress: [45, 30],
        cards: [
          { title: "SO-0142 · 40 boxes", client: "Négoce Duval", time: "16:00", tags: ["Express"], late: "Delivery Thursday", status: "warn" },
          { title: "SO-0139 · Mixed pallet", client: "Bati Pro", time: "08:00", status: "idle" },
        ],
      },
      {
        name: "Delivered & invoiced",
        count: 2,
        progress: [70, 30],
        cards: [
          { title: "SO-0131 · 12 rolls", client: "Atelier Morel", time: "02:00", tags: ["Invoiced", "Paid"], status: "ok" },
          { title: "SO-0128 · Restock", client: "Négoce Duval", time: "01:00", status: "ok" },
        ],
      },
    ],
  },
  "atelier-production-odoo": {
    kind: "table",
    title: "Manufacturing · Manufacturing orders",
    notes: ["delay detected", "linked to the sale"],
    rows: [
      { ref: "MO/0418", product: "T-200 frame", qty: "24", date: "12/23", state: "In progress", tone: "bg-amber-100 text-amber-800" },
      { ref: "MO/0417", product: "Steel panel", qty: "60", date: "12/22", state: "Done", tone: "bg-emerald-100 text-emerald-800" },
      { ref: "MO/0416", product: "Wall bracket", qty: "120", date: "12/21", state: "Late", tone: "bg-rose-100 text-rose-700" },
      { ref: "MO/0415", product: "T-100 frame", qty: "18", date: "12/20", state: "Done", tone: "bg-emerald-100 text-emerald-800" },
    ],
  },
  "whatsapp-n8n-commandes": {
    kind: "flow",
    title: "n8n · whatsapp_to_quote",
    notes: ["0 copy-paste", "quote in 40 s"],
    nodes: [
      { label: "WhatsApp", icon: "whatsapp", tone: "text-emerald-600" },
      { label: "AI agent", icon: "agent", tone: "text-indigo-600" },
      { label: "Odoo Sales", icon: "sales", tone: "text-[var(--color-odoo)]" },
    ],
    feed: [
      { author: "Customer", initials: "CU", time: "09:12", text: "40 boxes of A-212 for Thursday?", tone: "bg-emerald-50" },
      { author: "AI agent", initials: "AI", time: "09:12", text: "Ref. and quantity extracted, stock OK.", tone: "bg-blue-50" },
      { author: "Odoo", initials: "OD", time: "09:13", text: "Quote SO-0142 created and sent.", tone: "bg-[#f6eef4]" },
    ],
  },
  "agent-ia-support-odoo": {
    kind: "flow",
    title: "n8n · support_level_1",
    notes: ["reply in 1 min", "escalates if unsure"],
    nodes: [
      { label: "Ticket", icon: "mail", tone: "text-sky-600" },
      { label: "AI agent", icon: "agent", tone: "text-indigo-600" },
      { label: "Odoo Helpdesk", icon: "helpdesk", tone: "text-[var(--color-odoo)]" },
    ],
    feed: [
      { author: "Customer", initials: "CU", time: "14:02", text: "Where is my order SO-0131?", tone: "bg-emerald-50" },
      { author: "AI agent", initials: "AI", time: "14:03", text: "Shipped yesterday, tracking sent by email.", tone: "bg-blue-50" },
      { author: "Odoo", initials: "OD", time: "14:03", text: "Ticket #812 resolved automatically.", tone: "bg-[#f6eef4]" },
    ],
  },
};

const COPY = {
  fr: {
    previews: frPreviews,
    fallback: {
      kanbanTitle: "Odoo · Pipeline",
      kanbanNotes: ["statut synchronisé", "étiquettes"],
      inProgress: "En cours",
      done: "Terminé",
      client: "Client",
      goLive: "Mise en production",
      flowTitle: "n8n · scénario",
      flowNotes: ["automatique", "tracé"],
      trigger: "Déclencheur",
      aiAgent: "Agent IA",
      triggered: "Scénario déclenché.",
      recordCreated: "Enregistrement créé.",
    },
    table: { ref: "Réf.", product: "Produit", qty: "Qté", date: "Date", state: "État" },
    nodeTrigger: "déclencheur",
    nodeDone: "exécuté",
  },
  en: {
    previews: enPreviews,
    fallback: {
      kanbanTitle: "Odoo · Pipeline",
      kanbanNotes: ["status synced", "tags"],
      inProgress: "In progress",
      done: "Done",
      client: "Customer",
      goLive: "Go-live",
      flowTitle: "n8n · workflow",
      flowNotes: ["automatic", "traced"],
      trigger: "Trigger",
      aiAgent: "AI agent",
      triggered: "Workflow triggered.",
      recordCreated: "Record created.",
    },
    table: { ref: "Ref.", product: "Product", qty: "Qty", date: "Date", state: "Status" },
    nodeTrigger: "trigger",
    nodeDone: "executed",
  },
} satisfies Record<Locale, PreviewCopy>;

function fallbackPreview(project: LandingProject, f: PreviewCopy["fallback"]): Preview {
  if (project.category === "ODOO") {
    return {
      kind: "kanban",
      title: f.kanbanTitle,
      notes: f.kanbanNotes,
      columns: [
        { name: f.inProgress, count: 2, progress: [40, 35], cards: [{ title: project.title, client: f.client, time: "08:00", status: "warn" }] },
        { name: f.done, count: 1, progress: [75, 25], cards: [{ title: f.goLive, client: f.client, time: "02:00", status: "ok" }] },
      ],
    };
  }
  return {
    kind: "flow",
    title: f.flowTitle,
    notes: f.flowNotes,
    nodes: [
      { label: f.trigger, icon: "website", tone: "text-sky-600" },
      { label: f.aiAgent, icon: "agent", tone: "text-indigo-600" },
      { label: "Odoo", icon: "sales", tone: "text-[var(--color-odoo)]" },
    ],
    feed: [
      { author: "n8n", initials: "N8", time: "09:00", text: f.triggered, tone: "bg-blue-50" },
      { author: "Odoo", initials: "OD", time: "09:01", text: f.recordCreated, tone: "bg-[#f6eef4]" },
    ],
  };
}

const statusDot = { ok: "bg-[var(--color-emerald)]", warn: "bg-amber-400", idle: "bg-slate-200 ring-1 ring-slate-300" } as const;

function WindowBar({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-1.5 border-b border-[var(--color-border)] bg-slate-50 px-3 py-1.5">
      <span className="h-2 w-2 rounded-full bg-rose-300" />
      <span className="h-2 w-2 rounded-full bg-amber-300" />
      <span className="h-2 w-2 rounded-full bg-emerald-300" />
      <span className="ml-2 truncate text-[10px] font-medium text-[var(--color-text-muted)]">{title}</span>
    </div>
  );
}

function Kanban({ columns }: { columns: KanbanColumn[] }) {
  return (
    <div className="grid grid-cols-2 gap-2.5 p-2.5">
      {columns.map((column) => (
        <div key={column.name} className="min-w-0">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--color-text)]">
            <span className="truncate">{column.name}</span>
            <span className="text-[var(--color-text-muted)]">{column.count}</span>
          </div>
          <div className="mt-1 flex h-1.5 overflow-hidden rounded-full bg-slate-200">
            <span className="bg-[var(--color-emerald)]" style={{ width: `${column.progress[0]}%` }} />
            <span className="bg-amber-400" style={{ width: `${column.progress[1]}%` }} />
          </div>
          <ul className="mt-2 space-y-1.5">
            {column.cards.map((card) => (
              <li key={card.title} className="rounded-md border border-[var(--color-border)] bg-white p-2 shadow-[0_1px_2px_rgba(15,23,42,0.05)]">
                <p className="truncate text-[11px] font-semibold text-[var(--color-text)]">{card.title}</p>
                <p className="truncate text-[10px] text-[var(--color-text-muted)]">{card.client}</p>
                {card.late ? <p className="text-[10px] text-rose-600">{card.late}</p> : null}
                {card.tags ? (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {card.tags.map((tag) => (
                      <span key={tag} className="rounded-full bg-[#f1e4ee] px-1.5 text-[9px] font-medium text-[var(--color-odoo)]">
                        {tag}
                      </span>
                    ))}
                  </div>
                ) : null}
                <div className="mt-1.5 flex items-center justify-between">
                  <span className="rounded border border-emerald-500/60 px-1 font-mono text-[9px] text-emerald-700">{card.time}</span>
                  <span className={`h-3 w-3 rounded-full ${statusDot[card.status]}`} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function Table({ rows, labels }: { rows: TableRow[]; labels: PreviewCopy["table"] }) {
  return (
    <table className="w-full table-fixed text-left text-[10px]">
      <thead className="border-b border-[var(--color-border)] text-[var(--color-text-muted)]">
        <tr>
          <th className="w-[22%] px-2.5 py-1.5 font-semibold">{labels.ref}</th>
          <th className="px-1 py-1.5 font-semibold">{labels.product}</th>
          <th className="w-[12%] px-1 py-1.5 font-semibold">{labels.qty}</th>
          <th className="w-[15%] px-1 py-1.5 font-semibold">{labels.date}</th>
          <th className="w-[24%] px-2.5 py-1.5 font-semibold">{labels.state}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.ref} className="border-b border-slate-100 last:border-0">
            <td className="px-2.5 py-1.5 font-semibold text-[var(--color-text)]">{row.ref}</td>
            <td className="truncate px-1 py-1.5 text-slate-700">{row.product}</td>
            <td className="px-1 py-1.5 text-slate-700">{row.qty}</td>
            <td className="px-1 py-1.5 text-slate-500">{row.date}</td>
            <td className="px-2.5 py-1.5">
              <span className={`whitespace-nowrap rounded-full px-1.5 py-0.5 font-semibold ${row.tone}`}>{row.state}</span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Flow({
  nodes,
  feed,
  triggerLabel,
  doneLabel,
}: {
  nodes: FlowNode[];
  feed: FeedItem[];
  triggerLabel: string;
  doneLabel: string;
}) {
  return (
    <div className="grid gap-2.5 p-2.5 sm:grid-cols-[1fr_1.1fr]">
      <div className="relative flex flex-col justify-between gap-3 rounded-lg bg-white/70 py-1">
        <span className="absolute bottom-5 left-[19px] top-5 w-px border-l-2 border-dashed border-slate-300" />
        {nodes.map((node, index) => (
          <div key={node.label} className="relative flex items-center gap-2">
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--color-border)] bg-white shadow-sm ${node.tone}`}>
              <AppIcon name={node.icon} className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[11px] font-semibold text-[var(--color-text)]">{node.label}</span>
              <span className="block text-[9px] text-[var(--color-emerald)]">{index === 0 ? triggerLabel : doneLabel}</span>
            </span>
          </div>
        ))}
      </div>
      <ul className="hidden space-y-1.5 sm:block">
        {feed.map((item) => (
          <li key={item.time + item.author} className="flex items-start gap-1.5">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-800 text-[8px] font-bold text-white">
              {item.initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[9px] text-[var(--color-text-muted)]">
                <span className="font-semibold text-[var(--color-text)]">{item.author}</span> · {item.time}
              </p>
              <p className={`rounded-md px-1.5 py-1 text-[10px] leading-snug text-slate-700 ${item.tone}`}>{item.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ProjectPreview({ project, locale }: { project: LandingProject; locale: Locale }) {
  const t = COPY[locale];
  const preview = t.previews[project.slug] ?? fallbackPreview(project, t.fallback);

  return (
    <div className="paper-grid relative h-60 overflow-hidden px-5 pb-0 pt-12 sm:px-8" aria-hidden="true">
      <span className="absolute right-4 top-3 font-[family-name:var(--font-hand)] text-base font-semibold text-[var(--color-odoo)] sm:text-lg">
        {preview.notes[0]}
      </span>
      <span className="absolute left-4 top-3 -rotate-3 font-[family-name:var(--font-hand)] text-base font-semibold text-[var(--color-blue)] sm:text-lg">
        {preview.notes[1]}
      </span>
      <div className="mx-auto h-full max-w-md overflow-hidden rounded-t-xl border border-b-0 border-[var(--color-border)] bg-white shadow-[0_16px_36px_rgba(15,23,42,0.12)] transition-transform duration-500 group-hover:-translate-y-1">
        <WindowBar title={preview.title} />
        {preview.kind === "kanban" ? <Kanban columns={preview.columns} /> : null}
        {preview.kind === "table" ? <Table rows={preview.rows} labels={t.table} /> : null}
        {preview.kind === "flow" ? (
          <Flow nodes={preview.nodes} feed={preview.feed} triggerLabel={t.nodeTrigger} doneLabel={t.nodeDone} />
        ) : null}
      </div>
    </div>
  );
}
