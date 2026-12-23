import type { Metadata } from "next";
import Link from "next/link";
import { AdminIcon } from "@/components/admin/AdminIcons";
import { TestimonialRowActions } from "@/components/admin/TestimonialRowActions";
import {
  dateFormat,
  projectCategoryLabels,
  projectCategoryTones,
  projectStatusLabels,
} from "@/components/admin/labels";
import { Badge, Card, EmptyState, PageHeader, ReadOnlyNotice, buttonStyles } from "@/components/admin/ui";
import { averageSatisfaction } from "@/lib/testimonials";
import { hasEnglishTranslation, listTestimonials } from "@/server/admin-data";
import { canEdit, requireAdminPage } from "@/server/admin-guard";

export const metadata: Metadata = { title: "Retours clients" };

export default async function AdminTestimonialsPage() {
  const session = await requireAdminPage();
  const editable = canEdit(session);
  const testimonials = await listTestimonials();
  const published = testimonials.filter((item) => item.status === "PUBLISHED");
  const average = averageSatisfaction(published);

  return (
    <div className="space-y-6">
      <PageHeader
        annotation="preuve sociale"
        title={
          <>
            Retours <span className="hl hl-yellow">clients</span>
          </>
        }
        description={
          published.length > 0
            ? `${published.length} retour${published.length > 1 ? "s" : ""} publié${published.length > 1 ? "s" : ""}, satisfaction moyenne ${average} %. Ils tournent sur l'accueil et alimentent la page Cas clients, dans l'ordre ci-dessous.`
            : "Aucun retour publié : l'accueil affiche la citation de Contenu & ROI en attendant."
        }
        actions={
          editable ? (
            <Link href="/admin/testimonials/new" className={buttonStyles.primary}>
              <AdminIcon name="plus" className="h-4 w-4" />
              Nouveau retour
            </Link>
          ) : null
        }
      />

      {!editable ? <ReadOnlyNotice /> : null}

      {testimonials.length === 0 ? (
        <EmptyState title="Aucun retour client pour le moment">
          {editable ? "Ajoutez un premier témoignage validé par votre client." : null}
        </EmptyState>
      ) : (
        <Card as="div" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <caption className="sr-only">Liste des retours clients, triés par ordre d&apos;affichage</caption>
              <thead className="border-b border-[var(--color-border)] bg-[var(--color-bg-subtle)] text-xs uppercase tracking-wide text-[var(--color-text-muted)]">
                <tr>
                  <th scope="col" className="w-16 px-5 py-3 font-semibold">Ordre</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Retour</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Catégorie</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Satisfaction</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Statut</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Modifié le</th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {testimonials.map((item, index) => (
                  <tr key={item.id} className="align-top transition hover:bg-[var(--color-bg-subtle)]/60">
                    <td className="px-5 py-3 font-[family-name:var(--font-hand)] text-2xl font-bold text-[var(--color-odoo)]">
                      {String(index + 1).padStart(2, "0")}
                    </td>
                    <td className="max-w-md px-3 py-3">
                      <Link
                        href={`/admin/testimonials/${item.id}`}
                        className="font-semibold text-[var(--color-text)] hover:text-[var(--color-odoo)]"
                      >
                        {item.author}
                      </Link>
                      <p className="text-xs text-[var(--color-text-muted)]">
                        {[item.role, item.company].filter(Boolean).join(" · ")}
                        {hasEnglishTranslation(item.translations) ? " · EN" : ""}
                      </p>
                      <p className="mt-1 line-clamp-2 font-[family-name:var(--font-hand)] text-lg leading-snug text-[var(--color-text)]">
                        {item.quote}
                      </p>
                    </td>
                    <td className="px-3 py-3">
                      <Badge tone={projectCategoryTones[item.category]}>{projectCategoryLabels[item.category]}</Badge>
                    </td>
                    <td className="px-3 py-3">
                      <span className="font-[family-name:var(--font-hand)] text-xl font-bold text-[var(--color-emerald)]">
                        {item.satisfaction} %
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <Badge
                        tone={
                          item.status === "PUBLISHED"
                            ? "bg-emerald-50 text-emerald-800 ring-emerald-200"
                            : "bg-slate-100 text-slate-600 ring-slate-200"
                        }
                      >
                        {projectStatusLabels[item.status]}
                      </Badge>
                    </td>
                    <td className="px-3 py-3 text-xs text-[var(--color-text-muted)]">{dateFormat.format(item.updatedAt)}</td>
                    <td className="px-5 py-3">
                      <TestimonialRowActions
                        id={item.id}
                        title={item.author}
                        status={item.status}
                        editable={editable}
                        isFirst={index === 0}
                        isLast={index === testimonials.length - 1}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
