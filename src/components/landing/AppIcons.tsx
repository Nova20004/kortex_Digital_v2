import type { ReactNode } from "react";

export type AppIconName =
  | "crm"
  | "sales"
  | "stock"
  | "purchase"
  | "manufacturing"
  | "invoice"
  | "accounting"
  | "workflow"
  | "agent"
  | "whatsapp"
  | "helpdesk"
  | "website"
  | "reporting"
  | "mail";

const tone = { fill: "currentColor", fillOpacity: 0.14, stroke: "none" } as const;
const dot = { fill: "currentColor", stroke: "none" } as const;

const paths: Record<AppIconName, ReactNode> = {
  crm: (
    <>
      <circle cx="12" cy="12" r="9" {...tone} />
      <path d="M20.6 9.4A9 9 0 1 1 14.6 3.4" />
      <path d="M16.6 10.6a5 5 0 1 1-3.2-3.2" />
      <circle cx="12" cy="12" r="1.4" {...dot} />
      <path d="m12 12 6.5-6.5" />
      <path d="M16.2 3.5h4.3v4.3" />
    </>
  ),
  sales: (
    <>
      <path d="M5.2 8h13.6l-1 11.6a1.6 1.6 0 0 1-1.6 1.4H7.8a1.6 1.6 0 0 1-1.6-1.4Z" {...tone} />
      <path d="M5.2 8h13.6l-1 11.6a1.6 1.6 0 0 1-1.6 1.4H7.8a1.6 1.6 0 0 1-1.6-1.4Z" />
      <path d="M9 10.5V6.5a3 3 0 0 1 6 0v4" />
      <path d="M9.4 14.6c.7.9 1.6 1.4 2.6 1.4s1.9-.5 2.6-1.4" />
    </>
  ),
  stock: (
    <>
      <path d="M12 2.8 20 7l-8 4.2L4 7Z" {...tone} />
      <path d="M12 2.8 20 7v10l-8 4.2L4 17V7Z" />
      <path d="m4 7 8 4.2L20 7" />
      <path d="M12 11.2v10" />
      <path d="m8 4.9 8 4.2v3.6" />
    </>
  ),
  purchase: (
    <>
      <path d="M5.8 7h14.7l-1.8 7.6a1.6 1.6 0 0 1-1.6 1.2H8.6a1.6 1.6 0 0 1-1.6-1.3Z" {...tone} />
      <path d="M2.5 3.5h2.2l2.3 11a1.6 1.6 0 0 0 1.6 1.3h8.5a1.6 1.6 0 0 0 1.6-1.2L20.5 7H5.8" />
      <path d="M10.5 10.5h5" />
      <circle cx="9.5" cy="19.8" r="1.4" />
      <circle cx="17" cy="19.8" r="1.4" />
    </>
  ),
  manufacturing: (
    <>
      <path d="M3 20.5V11l5 3V11l5 3V5.5a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1v15Z" {...tone} />
      <path d="M3 20.5V11l5 3V11l5 3V5.5a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1v15" />
      <path d="M1.8 20.5h20.4" />
      <path d="M6 17.3h2M10.5 17.3h2M15 17.3h2" />
      <path d="M15 8h1.5" />
    </>
  ),
  invoice: (
    <>
      <path d="M14 2.5H7a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h5.5" {...tone} />
      <path d="M12.5 21.5H7a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2h7l5.5 5.5v4" />
      <path d="M14 2.5V7a1 1 0 0 0 1 1h4.5" />
      <path d="M8.5 11.5h6M8.5 15h3.5" />
      <circle cx="17.5" cy="17.8" r="3.8" {...tone} />
      <circle cx="17.5" cy="17.8" r="3.8" />
      <path d="m15.9 17.9 1.1 1.1 2.2-2.4" />
    </>
  ),
  accounting: (
    <>
      <rect x="5" y="2.5" width="14" height="19" rx="2.5" {...tone} />
      <rect x="5" y="2.5" width="14" height="19" rx="2.5" />
      <rect x="8" y="5.5" width="8" height="3.5" rx="1" />
      <circle cx="9" cy="12.8" r="0.95" {...dot} />
      <circle cx="12" cy="12.8" r="0.95" {...dot} />
      <circle cx="9" cy="15.8" r="0.95" {...dot} />
      <circle cx="12" cy="15.8" r="0.95" {...dot} />
      <circle cx="9" cy="18.6" r="0.95" {...dot} />
      <circle cx="12" cy="18.6" r="0.95" {...dot} />
      <path d="M15 12.8v5.8" />
    </>
  ),
  workflow: (
    <>
      <circle cx="4.8" cy="12" r="2.3" {...tone} />
      <circle cx="4.8" cy="12" r="2.3" />
      <rect x="9.8" y="9.6" width="4.4" height="4.8" rx="1.2" {...tone} />
      <rect x="9.8" y="9.6" width="4.4" height="4.8" rx="1.2" />
      <circle cx="19.2" cy="5.8" r="2.3" />
      <circle cx="19.2" cy="18.2" r="2.3" />
      <path d="M7.1 12h2.7" />
      <path d="M14.2 12c1.6 0 1.2-6.2 2.7-6.2" />
      <path d="M14.2 12c1.6 0 1.2 6.2 2.7 6.2" />
    </>
  ),
  agent: (
    <>
      <rect x="4.5" y="7.5" width="15" height="12" rx="3.2" {...tone} />
      <rect x="4.5" y="7.5" width="15" height="12" rx="3.2" />
      <path d="M12 7.5V5" />
      <circle cx="12" cy="3.8" r="1.2" />
      <circle cx="9.3" cy="12.8" r="1.3" />
      <circle cx="14.7" cy="12.8" r="1.3" />
      <path d="M10 16.3h4" />
      <path d="M2.5 12v3M21.5 12v3" />
    </>
  ),
  whatsapp: (
    <>
      <path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Z" {...tone} />
      <path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Z" />
      <path d="M9.3 7.9h1.2l.8 2-1 1a5.4 5.4 0 0 0 2.8 2.8l1-1 2 .8v1.2a1.2 1.2 0 0 1-1.3 1.2A7.1 7.1 0 0 1 8.1 9.2a1.2 1.2 0 0 1 1.2-1.3Z" />
    </>
  ),
  helpdesk: (
    <>
      <path d="M4 14.5V12a8 8 0 0 1 16 0v2.5" />
      <rect x="3" y="13" width="4" height="6" rx="1.6" {...tone} />
      <rect x="3" y="13" width="4" height="6" rx="1.6" />
      <rect x="17" y="13" width="4" height="6" rx="1.6" {...tone} />
      <rect x="17" y="13" width="4" height="6" rx="1.6" />
      <path d="M19 19v.4a2.6 2.6 0 0 1-2.6 2.6H13.5" />
      <circle cx="12.3" cy="22" r="0.9" {...dot} />
    </>
  ),
  website: (
    <>
      <rect x="2.5" y="4" width="19" height="16" rx="2.5" />
      <path d="M2.5 8.5h19" />
      <circle cx="5.5" cy="6.25" r="0.75" {...dot} />
      <circle cx="8" cy="6.25" r="0.75" {...dot} />
      <rect x="5.5" y="11.3" width="6" height="5.7" rx="1.2" {...tone} />
      <rect x="5.5" y="11.3" width="6" height="5.7" rx="1.2" />
      <path d="M14.5 12h4M14.5 14.7h4M14.5 17.3h2.5" />
    </>
  ),
  reporting: (
    <>
      <path d="M3.5 3.5v15a2 2 0 0 0 2 2h15" />
      <rect x="7" y="13" width="3" height="4" rx="1" {...tone} />
      <rect x="7" y="13" width="3" height="4" rx="1" />
      <rect x="12" y="10.5" width="3" height="6.5" rx="1" {...tone} />
      <rect x="12" y="10.5" width="3" height="6.5" rx="1" />
      <rect x="17" y="8" width="3" height="9" rx="1" {...tone} />
      <rect x="17" y="8" width="3" height="9" rx="1" />
      <path d="m7.5 8.5 3.5-3 3 2 4.5-4" />
    </>
  ),
  mail: (
    <>
      <rect x="2.8" y="5" width="18.4" height="14" rx="2.4" {...tone} />
      <rect x="2.8" y="5" width="18.4" height="14" rx="2.4" />
      <path d="m3.5 6.5 7.3 6a1.9 1.9 0 0 0 2.4 0l7.3-6" />
      <path d="M3.6 18.2 9.3 12.8M20.4 18.2l-5.7-5.4" />
    </>
  ),
};

export function AppIcon({ name, className }: { name: AppIconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}
