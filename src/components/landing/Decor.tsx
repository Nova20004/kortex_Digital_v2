import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type ArrowVariant = "curve" | "loop" | "down" | "right";

const arrowPaths: Record<ArrowVariant, { viewBox: string; line: string; head: string }> = {
  curve: { viewBox: "0 0 80 50", line: "M4 44C20 14 46 6 72 12", head: "M62 5l10 7-11 5" },
  loop: {
    viewBox: "0 0 90 70",
    line: "M6 62C18 40 40 56 36 38 33 24 18 30 26 42 36 56 62 30 82 14",
    head: "M70 12l12 2-4 11",
  },
  down: { viewBox: "0 0 40 70", line: "M22 4C8 22 30 40 18 64", head: "M10 54l8 10 8-9" },
  right: { viewBox: "0 0 90 30", line: "M4 18C26 6 54 26 84 14", head: "M74 6l10 8-11 6" },
};

export function HandArrow({ variant = "curve", className }: { variant?: ArrowVariant; className?: string }) {
  const path = arrowPaths[variant];
  return (
    <svg viewBox={path.viewBox} className={className} aria-hidden="true" fill="none">
      <path d={path.line} stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <path d={path.head} stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

type StickerTone = "yellow" | "violet" | "blue" | "emerald" | "white" | "rose";

const stickerTones: Record<StickerTone, string> = {
  yellow: "bg-amber-200 text-amber-950",
  violet: "bg-[var(--color-odoo)] text-white",
  blue: "bg-blue-100 text-blue-900",
  emerald: "bg-emerald-100 text-emerald-900",
  white: "bg-white text-[var(--color-text)]",
  rose: "bg-rose-100 text-rose-900",
};

export function Sticker({
  children,
  tone = "yellow",
  rotate = "-rotate-3",
  plain = false,
  className,
}: {
  children: ReactNode;
  tone?: StickerTone;
  rotate?: string;
  plain?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-bold ring-1 ring-black/5 shadow-[0_2px_0_rgba(15,23,42,0.12),0_8px_18px_rgba(15,23,42,0.10)]",
        plain ? "text-xs" : "text-[11px] uppercase tracking-wide",
        stickerTones[tone],
        rotate,
        className,
      )}
    >
      {children}
    </span>
  );
}

export function EditorWindow({
  title,
  children,
  className,
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-[var(--color-border)] bg-white text-left shadow-[0_18px_40px_rgba(15,23,42,0.12)]",
        className,
      )}
    >
      <div className="flex items-center gap-1.5 border-b border-[var(--color-border)] bg-slate-50 px-3 py-2">
        <span className="h-2 w-2 rounded-full bg-rose-300" aria-hidden="true" />
        <span className="h-2 w-2 rounded-full bg-amber-300" aria-hidden="true" />
        <span className="h-2 w-2 rounded-full bg-emerald-300" aria-hidden="true" />
        <span className="ml-2 truncate text-[11px] font-medium text-[var(--color-text-muted)]">{title}</span>
      </div>
      <div className="p-3">{children}</div>
    </div>
  );
}

export function StatusMark({ positive, className }: { positive: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-white",
        positive ? "bg-[var(--color-emerald)]" : "bg-rose-500",
        className,
      )}
    >
      <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none">
        <path
          d={positive ? "m2.5 6.2 2.3 2.3 4.7-5" : "m3 3 6 6M9 3 3 9"}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function HandNote({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("font-[family-name:var(--font-hand)] text-xl font-semibold leading-tight", className)}>
      {children}
    </span>
  );
}
