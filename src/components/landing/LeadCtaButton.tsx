"use client";

import { motion } from "framer-motion";
import { useLeadModal, type LeadIntent } from "@/components/landing/LeadModalProvider";
import { SPRING_POP } from "@/lib/motion";
import { cn } from "@/lib/utils";

type LeadCtaButtonProps = {
  intent: LeadIntent;
  children: string;
  variant?: "primary" | "nav";
  className?: string;
  message?: string;
  source?: string;
  onClick?: () => void;
};

export function LeadCtaButton({
  intent,
  children,
  variant = "primary",
  className,
  message,
  source,
  onClick,
}: LeadCtaButtonProps) {
  const { openModal } = useLeadModal();

  return (
    <motion.button
      type="button"
      onClick={() => {
        onClick?.();
        openModal(intent, message || source ? { message, source } : undefined);
      }}
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileTap="tap"
      variants={{ rest: { scale: 1, y: 0 }, hover: { scale: 1.03, y: -1 }, tap: { scale: 0.96, y: 0 } }}
      transition={SPRING_POP}
      className={cn(
        "inline-flex items-center justify-center px-5 text-sm font-semibold transition-colors",
        variant === "primary" &&
          "min-h-11 rounded-full bg-[var(--color-odoo)] text-white shadow-[0_10px_24px_rgba(113,75,103,0.28)] hover:bg-[var(--color-odoo-dark)]",
        variant === "nav" && "min-h-10 rounded-lg bg-[var(--color-odoo)] text-white hover:bg-[var(--color-odoo-dark)]",
        className,
      )}
    >
      {children}
      {variant === "primary" ? (
        <motion.span
          aria-hidden="true"
          className="ml-2 inline-block"
          variants={{ rest: { x: 0 }, hover: { x: 4 }, tap: { x: 2 } }}
          transition={SPRING_POP}
        >
          →
        </motion.span>
      ) : null}
    </motion.button>
  );
}
