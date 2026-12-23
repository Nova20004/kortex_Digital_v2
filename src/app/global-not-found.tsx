import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { siteUrl } from "@/lib/site";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Page introuvable | Kortex Digital",
  description: "Cette page n'existe pas ou a été déplacée.",
};

/** 404 des URL sans route : page HTML complète, car le site a deux layouts racines (public et admin). */
export default function GlobalNotFound() {
  return (
    <html lang="fr" className={fontVariables}>
      <body>
        <main className="page-dots flex min-h-screen flex-col items-center justify-center px-4 text-center">
          <Link href="/" aria-label="Kortex Digital, accueil">
            <Logo />
          </Link>
          <h1 className="mt-8 font-[family-name:var(--font-display)] text-3xl font-bold">
            Page <span className="hl hl-yellow">introuvable</span>
          </h1>
          <p className="mt-3 max-w-md text-[var(--color-text-muted)]">
            Cette page n&apos;existe pas ou a été déplacée.
            <span className="block" lang="en">
              This page does not exist or has been moved.
            </span>
          </p>
          <div className="mt-6 flex gap-4 text-sm font-semibold text-[var(--color-odoo)]">
            <Link href="/">Retour à l&apos;accueil</Link>
            <Link href="/en" lang="en">
              Back to home
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
