import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminIcon, type AdminIconName } from "@/components/admin/AdminIcons";
import { LoginForm } from "@/components/admin/LoginForm";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { Logo } from "@/components/ui/Logo";
import { getSession } from "@/server/auth";

export const metadata: Metadata = { title: "Connexion" };

const safeguards: { icon: AdminIconName; title: string; text: string }[] = [
  { icon: "lock", title: "Session chiffrée", text: "Cookie HTTP-only signé, expiration après 8 heures." },
  { icon: "shield", title: "Accès par rôle", text: "Administrateur, éditeur ou lecteur : chacun voit ce qu'il doit voir." },
  { icon: "history", title: "Actions tracées", text: "Chaque modification est inscrite au journal d'audit." },
];

function nextTarget(value: string | string[] | undefined): string {
  const next = typeof value === "string" ? value : "";
  return /^\/admin(\/|\?|$)/.test(next) && !next.startsWith("/admin/login") ? next : "/admin";
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const next = nextTarget(params.next);
  if (await getSession()) redirect(next);

  return (
    <div className="page-dots">
      <main className="mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-4 py-10 sm:px-8 lg:grid-cols-2 lg:gap-16">
        <MotionReveal variant="left" className="flex flex-col">
          <Logo imgClassName="h-16 sm:h-20" priority className="self-start" />
          <p className="mt-8 -rotate-2 self-start font-[family-name:var(--font-hand)] text-2xl font-semibold text-[var(--color-blue)]">
            réservé à l&apos;équipe
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-hand)] text-5xl font-bold leading-[1.02] text-[var(--color-text)] sm:text-6xl">
            Espace de <span className="hl hl-yellow">pilotage</span> Kortex
          </h1>
          <p className="mt-5 max-w-md text-base leading-7 text-[var(--color-text-muted)]">
            Suivez les demandes de diagnostic, publiez vos cas clients et ajustez les contenus du site depuis un accès
            sécurisé, réservé aux membres habilités.
          </p>
          <ul className="mt-8 grid max-w-md gap-3">
            {safeguards.map((item) => (
              <li
                key={item.title}
                className="flex items-start gap-3 rounded-2xl border border-[var(--color-border)] bg-white/90 p-3.5"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f6eef4] text-[var(--color-odoo)]">
                  <AdminIcon name={item.icon} className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-[var(--color-text)]">{item.title}</span>
                  <span className="block text-xs leading-5 text-[var(--color-text-muted)]">{item.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </MotionReveal>

        <MotionReveal variant="right" delay={120}>
          <LoginForm next={next} />
        </MotionReveal>
      </main>
    </div>
  );
}
