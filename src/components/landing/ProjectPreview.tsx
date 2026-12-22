import { AppIcon, type AppIconName } from "@/components/landing/AppIcons";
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

const previews: Record<string, Preview> = {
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

function fallbackPreview(project: LandingProject): Preview {
  if (project.category === "ODOO") {
    return {
      kind: "kanban",
      title: "Odoo · Pipeline",
      notes: ["statut synchronisé", "étiquettes"],
      columns: [
        { name: "En cours", count: 2, progress: [40, 35], cards: [{ title: project.title, client: "Client", time: "08:00", status: "warn" }] },
        { name: "Terminé", count: 1, progress: [75, 25], cards: [{ title: "Mise en production", client: "Client", time: "02:00", status: "ok" }] },
      ],
    };
  }
  return {
    kind: "flow",
    title: "n8n · scénario",
    notes: ["automatique", "tracé"],
    nodes: [
      { label: "Déclencheur", icon: "website", tone: "text-sky-600" },
      { label: "Agent IA", icon: "agent", tone: "text-indigo-600" },
      { label: "Odoo", icon: "sales", tone: "text-[var(--color-odoo)]" },
    ],
    feed: [
      { author: "n8n", initials: "N8", time: "09:00", text: "Scénario déclenché.", tone: "bg-blue-50" },
      { author: "Odoo", initials: "OD", time: "09:01", text: "Enregistrement créé.", tone: "bg-[#f6eef4]" },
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

function Table({ rows }: { rows: TableRow[] }) {
  return (
    <table className="w-full table-fixed text-left text-[10px]">
      <thead className="border-b border-[var(--color-border)] text-[var(--color-text-muted)]">
        <tr>
          <th className="w-[22%] px-2.5 py-1.5 font-semibold">Réf.</th>
          <th className="px-1 py-1.5 font-semibold">Produit</th>
          <th className="w-[12%] px-1 py-1.5 font-semibold">Qté</th>
          <th className="w-[15%] px-1 py-1.5 font-semibold">Date</th>
          <th className="w-[24%] px-2.5 py-1.5 font-semibold">État</th>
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

function Flow({ nodes, feed }: { nodes: FlowNode[]; feed: FeedItem[] }) {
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
              <span className="block text-[9px] text-[var(--color-emerald)]">{index === 0 ? "déclencheur" : "exécuté"}</span>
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

export function ProjectPreview({ project }: { project: LandingProject }) {
  const preview = previews[project.slug] ?? fallbackPreview(project);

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
        {preview.kind === "table" ? <Table rows={preview.rows} /> : null}
        {preview.kind === "flow" ? <Flow nodes={preview.nodes} feed={preview.feed} /> : null}
      </div>
    </div>
  );
}
