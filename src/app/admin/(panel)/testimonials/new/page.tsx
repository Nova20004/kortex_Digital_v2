import type { Metadata } from "next";
import Link from "next/link";
import { TestimonialForm } from "@/components/admin/TestimonialForm";
import { PageHeader, ReadOnlyNotice, buttonStyles } from "@/components/admin/ui";
import { nextTestimonialSortOrder } from "@/server/admin-data";
import { canEdit, requireAdminPage } from "@/server/admin-guard";

export const metadata: Metadata = { title: "Nouveau retour client" };

export default async function NewTestimonialPage() {
  const session = await requireAdminPage();
  const editable = canEdit(session);

  return (
    <div className="space-y-6">
      <PageHeader
        annotation="nouveau témoignage"
        title={
          <>
            Ajouter un <span className="hl hl-yellow">retour client</span>
          </>
        }
        description="Enregistrez-le en brouillon le temps de le faire valider par le client, puis publiez-le."
        actions={
          <Link href="/admin/testimonials" className={buttonStyles.secondary}>
            Retour à la liste
          </Link>
        }
      />
      {editable ? (
        <TestimonialForm
          initial={{
            author: "",
            role: "",
            company: "",
            quote: "",
            satisfaction: 90,
            category: "ODOO",
            status: "DRAFT",
            sortOrder: await nextTestimonialSortOrder(),
            en: { quote: "", role: "", company: "" },
          }}
        />
      ) : (
        <ReadOnlyNotice />
      )}
    </div>
  );
}
