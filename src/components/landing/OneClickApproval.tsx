"use client";

import { startTransition, useOptimistic, useState } from "react";

type Status = "pending" | "approved";

function confirmReorder() {
  return new Promise<void>((resolve) => setTimeout(resolve, 900));
}

export function OneClickApproval() {
  const [status, setStatus] = useState<Status>("pending");
  const [optimisticStatus, setOptimisticStatus] = useOptimistic(status);
  const syncing = optimisticStatus === "approved" && status !== "approved";

  function approve() {
    startTransition(async () => {
      setOptimisticStatus("approved");
      await confirmReorder();
      startTransition(() => setStatus("approved"));
    });
  }

  if (optimisticStatus === "approved") {
    return (
      <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-emerald-50 px-3 py-2 ring-1 ring-emerald-200">
        <p className="flex items-center gap-2 text-[11px] font-semibold text-emerald-800" aria-live="polite">
          <svg viewBox="0 0 12 12" className="h-3 w-3 shrink-0" fill="none" aria-hidden="true">
            <path d="m2.5 6.2 2.3 2.3 4.7-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {syncing ? "Validé, synchronisation Odoo…" : "PO/0233 créé dans Odoo"}
        </p>
        {!syncing && (
          <button
            type="button"
            onClick={() => setStatus("pending")}
            className="text-[10px] font-medium text-emerald-700 underline-offset-2 hover:underline"
          >
            Rejouer
          </button>
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={approve}
      className="mt-3 flex min-h-9 w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-odoo)] text-[11px] font-semibold text-white transition duration-300 ease-[var(--ease-ae)] hover:bg-[var(--color-odoo-dark)] active:scale-[0.97]"
    >
      Valider le réapprovisionnement
    </button>
  );
}
