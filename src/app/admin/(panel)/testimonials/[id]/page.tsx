import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TestimonialForm } from "@/components/admin/TestimonialForm";
import { PageHeader, ReadOnlyNotice, buttonStyles } from "@/components/admin/ui";
import { getTestimonialForm } from "@/server/admin-data";
import { canEdit, requireAdminPage } from "@/server/admin-guard";
import { recordIdSchema } from "@/server/schemas";

export const metadata: Metadata = { title: "Modifier le retour client" };

export default async function EditTestimonialPage({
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

  const testimonial = await getTestimonialForm(id.data);
  if (!testimonial) notFound();
  const created = (await searchParams).created === "1";

  return (
    <div className="space-y-6">
      <PageHeader
        annotation={testimonial.status === "PUBLISHED" ? "en ligne" : "brouillon"}
        title={testimonial.author}
        description={[testimonial.role, testimonial.company].filter(Boolean).join(" · ")}
        actions={
          <Link href="/admin/testimonials" className={buttonStyles.secondary}>
            Retour à la liste
          </Link>
        }
      />
      {created ? (
        <p role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-900">
          Retour client créé. Vous pouvez poursuivre son édition.
        </p>
      ) : null}
      {!editable ? <ReadOnlyNotice /> : null}
      <TestimonialForm initial={testimonial} readOnly={!editable} />
    </div>
  );
}
