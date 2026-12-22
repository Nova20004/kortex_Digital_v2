import { AppIcon, type AppIconName } from "@/components/landing/AppIcons";
import { HandNote } from "@/components/landing/Decor";

const apps: { name: string; icon: AppIconName }[] = [
  { name: "CRM", icon: "crm" },
  { name: "Ventes", icon: "sales" },
  { name: "Stocks", icon: "stock" },
  { name: "Achats", icon: "purchase" },
  { name: "Fabrication", icon: "manufacturing" },
  { name: "Facturation", icon: "invoice" },
  { name: "Comptabilité", icon: "accounting" },
  { name: "n8n / Make", icon: "workflow" },
  { name: "Agents IA", icon: "agent" },
  { name: "WhatsApp", icon: "whatsapp" },
  { name: "Assistance", icon: "helpdesk" },
  { name: "Site Web", icon: "website" },
  { name: "Reporting", icon: "reporting" },
];

const ARCH_PATH = "M0 100 C 240 0, 960 0, 1200 100";

function AppGroup({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul
      aria-hidden={hidden || undefined}
      className={`flex shrink-0 items-center gap-4 pr-4 sm:gap-6 sm:pr-6 ${hidden ? "marquee-copy" : ""}`}
    >
      {apps.map((app) => (
        <li key={app.name} className="group">
          <div className="flex w-24 flex-col items-center gap-2 transition-transform duration-300 ease-out group-hover:scale-110 sm:w-28">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-900/15 bg-white text-slate-900 shadow-[0_6px_16px_rgba(15,23,42,0.06)] transition-all duration-300 group-hover:border-slate-900/40 group-hover:shadow-[0_12px_28px_rgba(15,23,42,0.14)] sm:h-[72px] sm:w-[72px]">
              <AppIcon
                name={app.icon}
                className="h-8 w-8 text-[#0f172a] transition-transform duration-300 group-hover:scale-105 sm:h-9 sm:w-9"
              />
            </span>
            <span className="text-sm font-semibold text-slate-900">{app.name}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function AppMarquee() {
  return (
    <section id="modules" aria-labelledby="modules-title" className="px-4 pb-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <svg aria-hidden="true" className="block h-12 w-full sm:h-16 lg:h-20" viewBox="0 0 1200 100" preserveAspectRatio="none">
          <path d={`${ARCH_PATH} Z`} fill="var(--color-bg-subtle)" />
          <path d={ARCH_PATH} fill="none" stroke="var(--color-border)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="-mt-px overflow-hidden rounded-b-[32px] border-x border-b border-[var(--color-border)] bg-[var(--color-bg-subtle)] pb-8 pt-2">
          <h2 id="modules-title" className="px-4 text-center">
            <HandNote className="text-2xl text-[var(--color-text-muted)]">
              Vos apps Odoo et vos outils,{" "}
              <span className="hl hl-blue text-[var(--color-text)]">enfin connectés</span>
            </HandNote>
          </h2>
          <div className="relative mt-6 py-3">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-[var(--color-bg-subtle)] to-transparent sm:w-20"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-[var(--color-bg-subtle)] to-transparent sm:w-20"
            />
            <div className="marquee">
              <div className="marquee-track">
                <AppGroup />
                <AppGroup hidden />
              </div>
            </div>
          </div>
          <p className="mt-4 px-4 text-center text-xs text-[var(--color-text-muted)]">
            Applications Odoo, plus de 400 connecteurs n8n et vos API métier.
          </p>
        </div>
      </div>
    </section>
  );
}