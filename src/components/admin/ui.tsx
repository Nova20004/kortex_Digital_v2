import type { ReactNode } from "react";
import { AdminIcon } from "@/components/admin/AdminIcons";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { cn } from "@/lib/utils";

export function PageHeader({
  annotation,
  title,
  description,
  actions,
}: {
  annotation: string;
  title: ReactNode;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <MotionReveal variant="fade" className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="-rotate-1 font-[family-name:var(--font-hand)] text-2xl font-semibold leading-none text-[var(--color-odoo)]">
          {annotation}
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-4xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </MotionReveal>
  );
}

export function Card({
  children,
  className,
  as: Tag = "section",
  labelledBy,
}: {
  children: ReactNode;
  className?: string;
  as?: "section" | "div" | "article";
  labelledBy?: string;
}) {
  return (
    <Tag
      aria-labelledby={labelledBy}
      className={cn(
        "rounded-3xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export function Badge({ children, tone, className }: { children: ReactNode; tone: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
        tone,
        className,
      )}
    >
      {children}
    </span>
  );
}

export function ReadOnlyNotice() {
  return (
    <p className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      <AdminIcon name="lock" className="mt-0.5 h-4 w-4 shrink-0" />
      Consultation seule : votre rôle Lecteur ne permet pas de modifier ces données.
    </p>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="paper-grid rounded-3xl border border-dashed border-[var(--color-border)] px-6 py-12 text-center">
      <p className="font-[family-name:var(--font-hand)] text-3xl font-semibold text-[var(--color-text)]">{title}</p>
      {children ? <div className="mt-2 text-sm text-[var(--color-text-muted)]">{children}</div> : null}
    </div>
  );
}

export const buttonStyles = {
  primary:
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--color-odoo)] px-5 text-sm font-semibold text-white transition hover:bg-[var(--color-odoo-dark)] disabled:cursor-not-allowed disabled:opacity-60",
  secondary:
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[var(--color-border)] bg-white px-5 text-sm font-semibold text-[var(--color-text)] transition hover:border-[var(--color-odoo)] hover:text-[var(--color-odoo)] disabled:cursor-not-allowed disabled:opacity-60",
  ghost:
    "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-semibold text-[var(--color-text-muted)] transition hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text)] disabled:cursor-not-allowed disabled:opacity-40",
  danger:
    "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40",
} as const;
