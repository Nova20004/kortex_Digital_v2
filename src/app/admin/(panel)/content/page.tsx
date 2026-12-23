import type { Metadata } from "next";
import { ContentEditor } from "@/components/admin/ContentEditor";
import { RevalidateButton } from "@/components/admin/RevalidateButton";
import { RoiConfigForm } from "@/components/admin/RoiConfigForm";
import { dateTimeFormat } from "@/components/admin/labels";
import { Card, PageHeader, ReadOnlyNotice } from "@/components/admin/ui";
import { getContentSections, getRoiForm } from "@/server/admin-data";
import { canEdit, requireAdminPage } from "@/server/admin-guard";

export const metadata: Metadata = { title: "Contenu & ROI" };

export default async function AdminContentPage() {
  const session = await requireAdminPage();
  const editable = canEdit(session);
  const [sections, roi] = await Promise.all([getContentSections(), getRoiForm()]);

  return (
    <div className="space-y-8">
      <PageHeader
        annotation="page d'accueil"
        title={
          <>
            Contenus et <span className="hl hl-yellow">simulateur</span>
          </>
        }
        description="Chaque enregistrement met à jour la page publique et le sitemap dès la visite suivante. La structure des sections reste fixe."
      />

      {!editable ? <ReadOnlyNotice /> : null}

      <div className="grid gap-6 lg:grid-cols-3">
        <section aria-labelledby="sections-title" className="space-y-4 lg:col-span-2">
          <h2 id="sections-title" className="font-[family-name:var(--font-display)] text-lg font-bold">
            Textes des sections
          </h2>
          <ContentEditor
            editable={editable}
            sections={sections.map((section) => ({
              key: section.key,
              value: section.value,
              updatedAt: section.updatedAt?.toISOString() ?? null,
            }))}
          />
        </section>

        <div className="space-y-6">
          <Card className="p-6" labelledBy="roi-title">
            <h2 id="roi-title" className="font-[family-name:var(--font-display)] text-lg font-bold">
              Simulateur ROI
            </h2>
            <p className="mb-4 mt-1 text-xs text-[var(--color-text-muted)]">
              {roi.updatedAt ? `Modifié le ${dateTimeFormat.format(roi.updatedAt)}.` : "Valeurs par défaut, jamais enregistrées."}
            </p>
            <RoiConfigForm initial={roi.values} editable={editable} />
          </Card>

          {editable ? (
            <Card className="p-6" labelledBy="revalidate-title">
              <h2 id="revalidate-title" className="font-[family-name:var(--font-display)] text-lg font-bold">
                Régénération ISR
              </h2>
              <p className="mb-4 mt-1 text-sm text-[var(--color-text-muted)]">
                Force la reconstruction de la page d&apos;accueil et de sitemap.xml, par exemple après une modification
                directe en base.
              </p>
              <RevalidateButton />
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}
