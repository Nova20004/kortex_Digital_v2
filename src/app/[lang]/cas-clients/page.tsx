import type { Metadata } from "next";
import { CaseStudiesExplorer } from "@/components/cases/CaseStudiesExplorer";
import { PageHero } from "@/components/layout/PageHero";
import { PublicShell } from "@/components/layout/PublicShell";
import { FinalCta } from "@/components/landing/FinalCta";
import { AnimatedCounter, MotionItem, MotionReveal } from "@/components/ui/MotionReveal";
import { isLocale, localeMeta, localePath, pageAlternates, type Locale } from "@/i18n/config";
import { ogImage, siteName } from "@/lib/site";
import { averageSatisfaction, getTestimonials } from "@/lib/testimonials";
import { getLandingData } from "@/server/landing";

export const revalidate = 3600;

const COPY = {
  fr: {
    title: "Cas clients et retours d'expérience",
    description:
      "Projets Odoo ERP, automatisations n8n / Make et agents IA livrés par Kortex Digital : résultats mesurés, retours clients et satisfaction.",
    kicker: "Du concret, pas des promesses !",
    titleBefore: "Nos ",
    highlight: "cas clients",
    intro: "Des flux réels, des gains mesurés et ce qu'en disent les équipes qui utilisent les outils au quotidien.",
    note: "filtrez par expertise",
    stats: { satisfaction: "Satisfaction moyenne", projects: "Projets publiés", testimonials: "Retours clients" },
  },
  en: {
    title: "Case studies and client feedback",
    description:
      "Odoo ERP projects, n8n / Make automations and AI agents delivered by Kortex Digital: measured results, client feedback and satisfaction.",
    kicker: "Real results, not promises!",
    titleBefore: "Our ",
    highlight: "case studies",
    intro: "Real flows, measured gains and what the teams who use the tools every day say about them.",
    note: "filter by expertise",
    stats: { satisfaction: "Average satisfaction", projects: "Published projects", testimonials: "Client feedback" },
  },
} satisfies Record<
  Locale,
  {
    title: string;
    description: string;
    kicker: string;
    titleBefore: string;
    highlight: string;
    intro: string;
    note: string;
    stats: { satisfaction: string; projects: string; testimonials: string };
  }
>;

function toLocale(lang: string): Locale {
  return isLocale(lang) ? lang : "fr";
}

export async function generateMetadata({ params }: PageProps<"/[lang]/cas-clients">): Promise<Metadata> {
  const locale = toLocale((await params).lang);
  const t = COPY[locale];
  const title = `${t.title} | ${siteName}`;
  return {
    title,
    description: t.description,
    alternates: pageAlternates(locale, "/cas-clients"),
    openGraph: {
      title,
      description: t.description,
      locale: localeMeta[locale].ogLocale,
      type: "website",
      siteName,
      images: [ogImage],
      url: localePath(locale, "/cas-clients"),
    },
    twitter: { card: "summary_large_image", title, description: t.description, images: [ogImage.url] },
  };
}

export default async function CaseStudiesPage({ params }: PageProps<"/[lang]/cas-clients">) {
  const locale = toLocale((await params).lang);
  const t = COPY[locale];
  const data = await getLandingData(locale);
  const testimonials = getTestimonials(locale, data.content.quote);
  const percent = locale === "fr" ? "\u00a0%" : "%";

  const stats = [
    { label: t.stats.satisfaction, value: averageSatisfaction(testimonials), suffix: percent, color: "text-[var(--color-emerald)]" },
    { label: t.stats.projects, value: data.projects.length, suffix: "", color: "text-[var(--color-odoo)]" },
    { label: t.stats.testimonials, value: testimonials.length, suffix: "", color: "text-[var(--color-blue)]" },
  ];

  return (
    <PublicShell locale={locale} page="/cas-clients" footer={data.content.footer}>
      <PageHero kicker={t.kicker} titleBefore={t.titleBefore} highlight={t.highlight} intro={t.intro} note={t.note}>
        <MotionReveal as="dl" stagger={0.08} delay={200} className="mx-auto mt-10 grid max-w-3xl gap-4 sm:grid-cols-3">
          {stats.map((stat) => (
            <MotionItem
              key={stat.label}
              variant="rise"
              className="rounded-3xl border border-[var(--color-border)] bg-white px-5 py-4 shadow-[var(--shadow-card)]"
            >
              <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">{stat.label}</dt>
              <dd className={`mt-1 font-[family-name:var(--font-hand)] text-4xl font-bold ${stat.color}`}>
                <AnimatedCounter value={stat.value} suffix={stat.suffix} />
              </dd>
            </MotionItem>
          ))}
        </MotionReveal>
      </PageHero>
      <CaseStudiesExplorer testimonials={testimonials} projects={data.projects} />
      <FinalCta locale={locale} />
    </PublicShell>
  );
}
