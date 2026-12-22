"use client";

import { useLeadModal, type LeadIntent } from "@/components/landing/LeadModalProvider";
import { cn } from "@/lib/utils";

type LeadCtaButtonProps = {
  intent: LeadIntent;
  children: string;
  variant?: "primary" | "nav";
  className?: string;
};

export function LeadCtaButton({
  intent,
  children,
  variant = "primary",
  className,
}: LeadCtaButtonProps) {
  const { openModal } = useLeadModal();

  return (
    <button
      type="button"
      onClick={() => openModal(intent)}
      className={cn(
        "inline-flex items-center justify-center px-5 text-sm font-semibold transition",
        variant === "primary" &&
          "min-h-11 rounded-full bg-[var(--color-odoo)] text-white shadow-[0_10px_24px_rgba(113,75,103,0.28)] hover:bg-[var(--color-odoo-dark)]",
        variant === "nav" && "min-h-10 rounded-lg bg-[var(--color-odoo)] text-white hover:bg-[var(--color-odoo-dark)]",
        className,
      )}
    >
      {children}
      {variant === "primary" ? <span aria-hidden="true" className="ml-2">→</span> : null}
    </button>
  );
}
