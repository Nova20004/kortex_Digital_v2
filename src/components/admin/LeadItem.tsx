"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useId, useState } from "react";
import { AdminIcon } from "@/components/admin/AdminIcons";
import { LeadStatusForm } from "@/components/admin/LeadStatusForm";
import { dateTimeFormat, leadPageLabels, leadStatusLabels, leadStatusTones, leadTypeLabels } from "@/components/admin/labels";
import { Badge, buttonStyles } from "@/components/admin/ui";
import { AE_EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";

type LeadView = {
  id: string;
  name: string;
  email: string;
  company: string;
  phone: string | null;
  message: string | null;
  type: keyof typeof leadTypeLabels;
  status: keyof typeof leadStatusLabels;
  internalNotes: string;
  createdAt: string;
  consentAt: string;
  sourcePage: string | null;
  hasRoi: boolean;
};

export function LeadItem({ lead, editable }: { lead: LeadView; editable: boolean }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <li className="overflow-hidden rounded-3xl border border-[var(--color-border)] bg-white shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex w-full flex-wrap items-center justify-between gap-3 px-5 py-4 text-left transition hover:bg-[var(--color-bg-subtle)]"
      >
        <span className="min-w-0">
          <span className="block truncate font-semibold text-[var(--color-text)]">
            {lead.name} <span className="font-normal text-[var(--color-text-muted)]">· {lead.company}</span>
          </span>
          <span className="block text-xs text-[var(--color-text-muted)]">
            {[
              leadTypeLabels[lead.type],
              dateTimeFormat.format(new Date(lead.createdAt)),
              lead.sourcePage ? (leadPageLabels[lead.sourcePage] ?? lead.sourcePage) : null,
              lead.hasRoi ? "estimation ROI jointe" : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </span>
        </span>
        <span className="flex items-center gap-3">
          <Badge tone={leadStatusTones[lead.status]}>{leadStatusLabels[lead.status]}</Badge>
          <svg
            viewBox="0 0 12 12"
            aria-hidden="true"
            className={cn("h-3 w-3 text-slate-500 transition-transform duration-200", open && "rotate-180")}
          >
            <path d="m2.5 4.5 3.5 3.5 3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <span className="sr-only">{open ? "Masquer le détail" : "Afficher le détail"}</span>
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={panelId}
            key="panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: AE_EASE }}
            className="overflow-hidden"
          >
            <div className="grid gap-6 border-t border-[var(--color-border)] px-5 py-5 lg:grid-cols-2">
              <dl className="grid content-start gap-3 text-sm">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">Email</dt>
                  <dd>
                    <a href={`mailto:${lead.email}`} className="font-medium text-[var(--color-blue)] hover:underline">
                      {lead.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">Téléphone</dt>
                  <dd>
                    {lead.phone ? (
                      <a href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`} className="font-medium hover:underline">
                        {lead.phone}
                      </a>
                    ) : (
                      <span className="text-[var(--color-text-muted)]">Non renseigné</span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">Message</dt>
                  <dd className="whitespace-pre-line rounded-2xl bg-[var(--color-bg-subtle)] p-3 leading-6">
                    {lead.message || <span className="text-[var(--color-text-muted)]">Aucun message.</span>}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">Consentement</dt>
                  <dd className="text-[var(--color-text-muted)]">Recueilli le {dateTimeFormat.format(new Date(lead.consentAt))}</dd>
                </div>
                <div>
                  <Link href={`/admin/leads/${lead.id}`} className={buttonStyles.secondary}>
                    Ouvrir la fiche complète
                    <AdminIcon name="external" className="h-4 w-4" />
                  </Link>
                </div>
              </dl>

              {editable ? (
                <LeadStatusForm id={lead.id} status={lead.status} internalNotes={lead.internalNotes} />
              ) : (
                <div className="text-sm">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">Notes internes</p>
                  <p className="mt-1 whitespace-pre-line rounded-2xl bg-[var(--color-bg-subtle)] p-3 leading-6">
                    {lead.internalNotes || <span className="text-[var(--color-text-muted)]">Aucune note.</span>}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </li>
  );
}
