import type { Metadata } from "next";
import Link from "next/link";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { PageHeader, ReadOnlyNotice, buttonStyles } from "@/components/admin/ui";
import { nextProjectSortOrder } from "@/server/admin-data";
import { canEdit, requireAdminPage } from "@/server/admin-guard";

export const metadata: Metadata = { title: "Nouveau projet" };

export default async function NewProjectPage() {
  const session = await requireAdminPage();
  const editable = canEdit(session);

  return (
    <div className="space-y-6">
      <PageHeader
        annotation="nouveau cas client"
        title={
          <>
            Créer un <span className="hl hl-yellow">projet</span>
          </>
        }
        description="Enregistrez-le en brouillon pour le préparer, ou publiez-le directement sur la page d'accueil."
        actions={
          <Link href="/admin/projects" className={buttonStyles.secondary}>
            Retour aux projets
          </Link>
        }
      />
      {editable ? (
        <ProjectForm
          initial={{
            title: "",
            slug: "",
            excerpt: "",
            content: "",
            category: "ODOO",
            status: "DRAFT",
            sortOrder: await nextProjectSortOrder(),
            coverImage: "",
            metrics: [],
          }}
        />
      ) : (
        <ReadOnlyNotice />
      )}
    </div>
  );
}
