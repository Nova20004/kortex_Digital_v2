import { AppIcon, type AppIconName } from "@/components/landing/AppIcons";
import { EditorWindow, HandArrow, HandNote, StatusMark, Sticker } from "@/components/landing/Decor";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { MotionItem, MotionReveal } from "@/components/ui/MotionReveal";
import type { LandingContent } from "@/lib/content";

const details: { icon: AppIconName; tag: string; bullets: string[] }[] = [
  {
    icon: "sales",
    tag: "Odoo ERP",
    bullets: ["CRM, ventes, stocks, achats, compta", "Modules sur-mesure maintenables", "Reprise de données et recette"],
  },
  {
    icon: "workflow",
    tag: "n8n · Make",
    bullets: ["Connecteurs API et webhooks", "Scénarios monitorés", "Hébergement souverain possible"],
  },
  {
    icon: "agent",
    tag: "LLM + RAG",
    bullets: ["Qualification de leads", "Support niveau 1", "Contrôle de factures"],
  },
  {
    icon: "crm",
    tag: "Senior dédié",
    bullets: ["Un seul interlocuteur", "Experts mobilisés à la demande", "Capacité ajustée au projet"],
  },
];

function CodeSnippet() {
  return (
    <EditorWindow title="kortex_sale/models/sale_order.py" className="mt-6">
      <pre className="overflow-x-auto font-mono text-[11px] leading-5 text-slate-700">
        <code>
          <span className="text-[var(--color-odoo)]">class</span> SaleOrder(models.Model):{"\n"}
          {"    "}_inherit = <span className="text-emerald-700">&quot;sale.order&quot;</span>
          {"\n"}
          {"    "}x_delivery_slot = fields.Selection(...){"\n"}
          {"    "}
          <span className="text-slate-400"># synchronisé par n8n vers le transporteur</span>
        </code>
      </pre>
    </EditorWindow>
  );
}

function TeamSnippet() {
  const experts = ["Odoo fonctionnel", "Dev Python", "Data / IA"];
  return (
    <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:items-center">
      <div className="flex items-center gap-2 rounded-2xl border border-[var(--color-border)] bg-white px-3 py-2 shadow-sm">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-odoo)] text-xs font-bold text-white">
          KD
        </span>
        <span className="text-sm">
          <span className="block font-semibold">Lead senior</span>
          <span className="block text-xs text-[var(--color-text-muted)]">votre contact unique</span>
        </span>
      </div>
      <HandArrow variant="right" className="hidden h-6 w-12 text-[var(--color-odoo)] sm:block" />
      <ul className="flex flex-wrap justify-center gap-2">
        {experts.map((expert) => (
          <li key={expert} className="rounded-full border border-dashed border-slate-300 bg-white px-3 py-1 text-xs text-slate-700">
            {expert}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Services({ data }: { data: LandingContent["services"] }) {
  return (
    <section id="services" className="px-4 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading title={data.title} tone="violet" />
        <p className="mx-auto mt-4 max-w-2xl text-center text-[var(--color-text-muted)]">
          Quatre expertises, une seule équipe. Nous choisissons l&rsquo;outil le plus simple qui tient dans la durée.
        </p>
        <MotionReveal stagger={0.1} className="mt-12 grid gap-5 md:grid-cols-6">
          {data.cards.map((card, index) => {
            const detail = details[index % details.length];
            const wide = index === 0 || index === 3;
            return (
              <MotionItem
                as="article"
                variant={index % 2 === 0 ? "rise" : "tilt"}
                hover
                key={card.title}
                className={`relative flex min-w-0 flex-col rounded-3xl border border-[var(--color-border)] bg-white p-6 shadow-[var(--shadow-card)] sm:p-7 ${
                  wide ? "md:col-span-4" : "md:col-span-2"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)]">
                    <AppIcon name={detail.icon} className="h-7 w-7" />
                  </span>
                  <Sticker tone={index % 2 === 0 ? "yellow" : "blue"} rotate={index % 2 === 0 ? "rotate-2" : "-rotate-2"}>
                    {detail.tag}
                  </Sticker>
                </div>
                <h3 className="mt-5 font-[family-name:var(--font-display)] text-xl font-bold">{card.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--color-text-muted)]">{card.text}</p>
                <ul className="mt-4 space-y-1.5 text-sm text-slate-700">
                  {detail.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2">
                      <StatusMark positive className="mt-0.5" />
                      {bullet}
                    </li>
                  ))}
                </ul>
                {index === 0 ? (
                  <div aria-hidden="true">
                    <CodeSnippet />
                  </div>
                ) : null}
                {index === 3 ? (
                  <div aria-hidden="true">
                    <TeamSnippet />
                  </div>
                ) : null}
                {index === 1 ? (
                  <HandNote className="mt-auto pt-5 text-lg text-[var(--color-odoo)]">+400 connecteurs prêts</HandNote>
                ) : null}
                {index === 2 ? (
                  <HandNote className="mt-auto pt-5 text-lg text-[var(--color-odoo)]">sur vos données, pas ailleurs</HandNote>
                ) : null}
              </MotionItem>
            );
          })}
        </MotionReveal>
      </div>
    </section>
  );
}
