import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-4 text-center">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">Page introuvable</h1>
      <p className="mt-3 text-[var(--color-text-muted)]">Cette page n’existe pas ou a été déplacée.</p>
      <Link href="/" className="mt-6 text-sm font-semibold text-[var(--color-odoo)]">
        Retour à l’accueil
      </Link>
    </main>
  );
}
