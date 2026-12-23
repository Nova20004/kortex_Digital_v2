import type { Metadata } from "next";
import Link from "next/link";
import { AdminIcon } from "@/components/admin/AdminIcons";
import { ProjectRowActions } from "@/components/admin/ProjectRowActions";
import {
  dateFormat,
  projectCategoryLabels,
  projectCategoryTones,
  projectStatusLabels,
} from "@/components/admin/labels";
import { Badge, Card, EmptyState, PageHeader, ReadOnlyNotice, buttonStyles } from "@/components/admin/ui";
import { listProjects } from "@/server/admin-data";
import { canEdit, requireAdminPage } from "@/server/admin-guard";

export const metadata: Metadata = { title: "Projets" };

export default async function AdminProjectsPage() {
  const session = await requireAdminPage();
  const editable = canEdit(session);
  const projects = await listProjects();
  const published = projects.filter((project) => project.status === "PUBLISHED").length;

  return (
    <div className="space-y-6">
      <PageHeader
        annotation="cas clients"
        title={
          <>
            Projets <span className="hl hl-violet">publiés</span> et brouillons
          </>
        }
        description={`${published} projet${published > 1 ? "s" : ""} visible${published > 1 ? "s" : ""} sur la page d'accueil, dans l'ordre ci-dessous. Les brouillons restent invisibles du public.`}
        actions={
          editable ? (
            <Link href="/admin/projects/new" className={buttonStyles.primary}>
              <AdminIcon name="plus" className="h-4 w-4" />
              Nouveau projet
            </Link>
          ) : null
        }
      />

      {!editable ? <ReadOnlyNotice /> : null}

      {projects.length === 0 ? (
        <EmptyState title="Aucun projet pour le moment">
          {editable ? "Créez un premier cas client pour alimenter la section Projets." : null}
        </EmptyState>
      ) : (
        <Card as="div" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <caption className="sr-only">Liste des projets, triés par ordre d&apos;affichage</caption>
              <thead className="border-b border-[var(--color-border)] bg-[var(--color-bg-subtle)] text-xs uppercase tracking-wide text-[var(--color-text-muted)]">
                <tr>
                  <th scope="col" className="w-16 px-5 py-3 font-semibold">Ordre</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Projet</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Catégorie</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Statut</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Modifié le</th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {projects.map((project, index) => (
                  <tr key={project.id} className="transition hover:bg-[var(--color-bg-subtle)]/60">
                    <td className="px-5 py-3 font-[family-name:var(--font-hand)] text-2xl font-bold text-[var(--color-odoo)]">
                      {String(index + 1).padStart(2, "0")}
                    </td>
                    <td className="px-3 py-3">
                      <Link href={`/admin/projects/${project.id}`} className="font-semibold text-[var(--color-text)] hover:text-[var(--color-odoo)]">
                        {project.title}
                      </Link>
                      <p className="text-xs text-[var(--color-text-muted)]">/{project.slug}</p>
                    </td>
                    <td className="px-3 py-3">
                      <Badge tone={projectCategoryTones[project.category]}>{projectCategoryLabels[project.category]}</Badge>
                    </td>
                    <td className="px-3 py-3">
                      <Badge
                        tone={
                          project.status === "PUBLISHED"
                            ? "bg-emerald-50 text-emerald-800 ring-emerald-200"
                            : "bg-slate-100 text-slate-600 ring-slate-200"
                        }
                      >
                        {projectStatusLabels[project.status]}
                      </Badge>
                    </td>
                    <td className="px-3 py-3 text-xs text-[var(--color-text-muted)]">{dateFormat.format(project.updatedAt)}</td>
                    <td className="px-5 py-3">
                      <ProjectRowActions
                        id={project.id}
                        title={project.title}
                        status={project.status}
                        editable={editable}
                        isFirst={index === 0}
                        isLast={index === projects.length - 1}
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
