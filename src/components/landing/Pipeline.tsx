import type { ReactNode } from "react";
import { AppIcon, type AppIconName } from "@/components/landing/AppIcons";
import { EditorWindow, HandNote, StatusMark, Sticker } from "@/components/landing/Decor";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { MotionItem, MotionReveal, PulseArrow } from "@/components/ui/MotionReveal";
import type { Locale } from "@/i18n/config";
import type { LandingContent } from "@/lib/content";

type PipelineCopy = {
  highlight: string;
  intro: string;
  intakeTitle: string;
  intakeMessage: string;
  intakeForm: string;
  processTitle: string;
  processNodes: string[];
  invoiceTitle: string;
  invoiceLine: string;
  invoiceLineAmount: string;
  vatLabel: string;
  vatAmount: string;
  total: string;
  posted: string;
  timings: string[];
  proofs: string[];
};

const COPY = {
  fr: {
    highlight: "automatisation",
    intro: "Exemple réel : une commande WhatsApp devient une facture Odoo, sans qu’un humain ne recopie une ligne.",
    intakeTitle: "WhatsApp Business · Client",
    intakeMessage: "Bonjour, 40 cartons réf. A-212 livrés jeudi, c’est possible ?",
    intakeForm: "Formulaire site : 3 nouvelles demandes",
    processTitle: "n8n · traitement_commande",
    processNodes: ["Extraction IA : réf., qté, date", "Stock A-212 : 142 dispo", "Client connu : tarif B2B"],
    invoiceTitle: "Odoo · FAC/2026/0142",
    invoiceLine: "40 x Carton A-212",
    invoiceLineAmount: "1 033,33 €",
    vatLabel: "TVA 20 %",
    vatAmount: "206,67 €",
    total: "1 240,00 €",
    posted: "Comptabilisée",
    timings: ["0 s", "+ 40 s", "+ 1 min 20"],
    proofs: ["Moins de 2 min de bout en bout", "0 ressaisie", "100 % traçable", "Alerte si anomalie"],
  },
  en: {
    highlight: "Automation",
    intro: "A real example: a WhatsApp order becomes an Odoo invoice, without anyone retyping a single line.",
    intakeTitle: "WhatsApp Business · Customer",
    intakeMessage: "Hi, 40 boxes of ref. A-212 delivered on Thursday, is that possible?",
    intakeForm: "Website form: 3 new requests",
    processTitle: "n8n · order_processing",
    processNodes: ["AI extraction: ref., qty, date", "Stock A-212: 142 available", "Known customer: B2B pricing"],
    invoiceTitle: "Odoo · INV/2026/0142",
    invoiceLine: "40 x Box A-212",
    invoiceLineAmount: "€1,033.33",
    vatLabel: "VAT 20%",
    vatAmount: "€206.67",
    total: "€1,240.00",
    posted: "Posted",
    timings: ["0 s", "+ 40 s", "+ 1 min 20 s"],
    proofs: ["Under 2 min end to end", "Zero re-keying", "100% traceable", "Alerts on anomalies"],
  },
} satisfies Record<Locale, PipelineCopy>;

const processIcons: AppIconName[] = ["agent", "stock", "crm"];

function IntakeSnippet({ t }: { t: PipelineCopy }) {
  return (
    <EditorWindow title={t.intakeTitle}>
      <div className="space-y-2 text-[11px] leading-4">
        <p className="w-fit max-w-[90%] rounded-lg rounded-tl-none bg-emerald-50 px-2 py-1.5 text-emerald-950">
          {t.intakeMessage}
        </p>
        <p className="flex items-center gap-1.5 rounded-md border border-dashed border-[var(--color-border)] px-2 py-1 text-slate-600">
          <AppIcon name="website" className="h-3.5 w-3.5" />
          {t.intakeForm}
        </p>
      </div>
    </EditorWindow>
  );
}

function ProcessSnippet({ t }: { t: PipelineCopy }) {
  const nodes: { label: string; icon: AppIconName }[] = processIcons.map((icon, index) => ({
    icon,
    label: t.processNodes[index],
  }));
  return (
    <EditorWindow title={t.processTitle}>
      <ol className="space-y-1.5">
        {nodes.map((node) => (
          <li key={node.label} className="flex items-center gap-2 rounded-md border border-[var(--color-border)] px-2 py-1 text-[11px] text-slate-700">
            <AppIcon name={node.icon} className="h-4 w-4 shrink-0" />
            <span className="flex-1">{node.label}</span>
            <StatusMark positive />
          </li>
        ))}
      </ol>
    </EditorWindow>
  );
}

function InvoiceSnippet({ t }: { t: PipelineCopy }) {
  return (
    <EditorWindow title={t.invoiceTitle}>
      <div className="text-[11px] text-slate-700">
        <div className="flex justify-between border-b border-[var(--color-border)] pb-1">
          <span>{t.invoiceLine}</span>
          <span>{t.invoiceLineAmount}</span>
        </div>
        <div className="flex justify-between py-1 text-slate-500">
          <span>{t.vatLabel}</span>
          <span>{t.vatAmount}</span>
        </div>
        <div className="flex items-center justify-between pt-1">
          <span className="font-bold text-[var(--color-text)]">{t.total}</span>
          <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-semibold text-emerald-800">{t.posted}</span>
        </div>
      </div>
    </EditorWindow>
  );
}

export function Pipeline({ data, locale }: { data: LandingContent["pipeline"]; locale: Locale }) {
  const t = COPY[locale];
  const snippets: ReactNode[] = [
    <IntakeSnippet key="intake" t={t} />,
    <ProcessSnippet key="process" t={t} />,
    <InvoiceSnippet key="invoice" t={t} />,
  ];
  return (
    <section id="pipeline" className="px-4 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading title={data.title} highlight={t.highlight} tone="blue" />
        <p className="mx-auto mt-4 max-w-2xl text-center text-[var(--color-text-muted)]">{t.intro}</p>
        <MotionReveal as="ol" stagger={0.18} className="mt-12 grid items-stretch gap-6 md:grid-cols-3 md:gap-12">
          {data.steps.map((step, index) => (
            <MotionItem
              as="li"
              variant="rise"
              hover
              key={step.title}
              className="relative flex h-full flex-col rounded-3xl border border-[var(--color-border)] bg-white p-6 shadow-[var(--shadow-card)]"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 font-[family-name:var(--font-display)] text-sm font-bold text-[var(--color-blue)]">
                  {index + 1}
                </span>
                <HandNote className="text-lg text-[var(--color-text-muted)]">
                  {t.timings[index] ?? ""}
                </HandNote>
              </div>
              <h3 className="mt-4 font-[family-name:var(--font-display)] text-xl font-bold">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--color-text-muted)]">{step.text}</p>
              <div className="mt-5 flex-1" aria-hidden="true">
                {snippets[index] ?? null}
              </div>
              {index < data.steps.length - 1 ? (
                <PulseArrow
                  index={index}
                  className="absolute -right-[46px] top-1/2 hidden h-6 w-11 text-[var(--color-odoo)] md:block"
                />
              ) : null}
            </MotionItem>
          ))}
        </MotionReveal>
        <MotionReveal as="ul" stagger={0.08} delay={200} className="mt-10 flex flex-wrap items-center justify-center gap-3">
          {t.proofs.map((proof, index) => (
            <MotionItem as="li" variant="scale" key={proof}>
              <Sticker
                tone={(["yellow", "white", "blue", "emerald"] as const)[index % 4]}
                rotate={index % 2 === 0 ? "-rotate-2" : "rotate-2"}
                plain
              >
                {proof}
              </Sticker>
            </MotionItem>
          ))}
        </MotionReveal>
      </div>
    </section>
  );
}
