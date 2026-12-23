import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { PublicShell } from "@/components/layout/PublicShell";
import { PricingExplorer } from "@/components/pricing/PricingExplorer";
import { isLocale, localeMeta, localePath, pageAlternates, type Locale } from "@/i18n/config";
import { ogImage, siteName } from "@/lib/site";
import { getLandingData } from "@/server/landing";

export const revalidate = 3600;

const COPY = {
  fr: {
    title: "Tarification indicative",
    description:
      "Propositions indicatives Kortex Digital pour freelances, PME et entreprises (mensuel ou annuel) et calculateur de réduction des coûts Odoo, n8n et agents IA.",
    kicker: "Des repères clairs, sans surprise",
    titleBefore: "Une ",
    highlight: "tarification",
    titleAfter: " à votre mesure",
    intro: "Des formules indicatives pour vous situer, puis une proposition établie après un échange de cadrage. Rien à acheter en ligne.",
    note: "estimez vos économies plus bas",
  },
  en: {
    title: "Indicative pricing",
    description:
      "Kortex Digital indicative proposals for freelancers, SMEs and enterprises (monthly or annual) and a cost reduction calculator for Odoo, n8n and AI agents.",
    kicker: "Clear benchmarks, no surprises",
    titleBefore: "",
    highlight: "Pricing",
    titleAfter: " that fits your company",
    intro: "Indicative plans to help you get your bearings, then a proposal drawn up after a scoping call. Nothing to buy online.",
    note: "estimate your savings below",
  },
} satisfies Record<
  Locale,
  {
    title: string;
    description: string;
    kicker: string;
    titleBefore: string;
    highlight: string;
    titleAfter: string;
    intro: string;
    note: string;
  }
>;

function toLocale(lang: string): Locale {
  return isLocale(lang) ? lang : "fr";
}

export async function generateMetadata({ params }: PageProps<"/[lang]/tarification">): Promise<Metadata> {
  const locale = toLocale((await params).lang);
  const t = COPY[locale];
  const title = `${t.title} | ${siteName}`;
  return {
    title,
    description: t.description,
    alternates: pageAlternates(locale, "/tarification"),
    openGraph: {
      title,
      description: t.description,
      locale: localeMeta[locale].ogLocale,
      type: "website",
      siteName,
      images: [ogImage],
      url: localePath(locale, "/tarification"),
    },
    twitter: { card: "summary_large_image", title, description: t.description, images: [ogImage.url] },
  };
}

export default async function PricingPage({ params }: PageProps<"/[lang]/tarification">) {
  const locale = toLocale((await params).lang);
  const t = COPY[locale];
  const data = await getLandingData(locale);

  return (
    <PublicShell locale={locale} page="/tarification" footer={data.content.footer}>
      <PageHero
        kicker={t.kicker}
        titleBefore={t.titleBefore}
        highlight={t.highlight}
        titleAfter={t.titleAfter}
        tone="violet"
        intro={t.intro}
        note={t.note}
      />
      <PricingExplorer />
    </PublicShell>
  );
}
