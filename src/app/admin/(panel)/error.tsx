"use client";

import { buttonStyles } from "@/components/admin/ui";

export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div role="alert" className="paper-grid rounded-3xl border border-[var(--color-border)] px-6 py-14 text-center">
      <p className="font-[family-name:var(--font-hand)] text-4xl font-bold text-[var(--color-text)]">Un imprévu est survenu</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-[var(--color-text-muted)]">
        Les données n&apos;ont pas pu être chargées. Vérifiez la connexion à la base puis réessayez.
      </p>
      <button type="button" onClick={reset} className={`${buttonStyles.primary} mt-6`}>
        Réessayer
      </button>
    </div>
  );
}
