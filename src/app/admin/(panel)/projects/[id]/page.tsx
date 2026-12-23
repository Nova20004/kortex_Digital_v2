import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { PageHeader, ReadOnlyNotice, buttonStyles } from "@/components/admin/ui";
import { getProjectForm } from "@/server/admin-data";
import { canEdit, requireAdminPage } from "@/server/admin-guard";
import { recordIdSchema } from "@/server/schemas";

export const metadata: Metadata = { title: "Modifier le projet" };

export default async function EditProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireAdminPage();
  const editable = canEdit(session);
  const id = recordIdSchema.safeParse((await params).id);
  if (!id.success) notFound();

  const project = await getProjectForm(id.data);
  if (!project) notFound();
  const created = (await searchParams).created === "1";

  return (
    <div className="space-y-6">
      <PageHeader
        annotation={project.status === "PUBLISHED" ? "en ligne" : "brouillon"}
        title={project.title}
        description={`Adresse interne : /${project.slug}`}
        actions={
          <Link href="/admin/projects" className={buttonStyles.secondary}>
            Retour aux projets
          </Link>
        }
      />
      {created ? (
        <p role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-900">
          Projet créé. Vous pouvez poursuivre son édition.
        </p>
      ) : null}
      {!editable ? <ReadOnlyNotice /> : null}
      <ProjectForm initial={project} readOnly={!editable} />
    </div>
  );
}
