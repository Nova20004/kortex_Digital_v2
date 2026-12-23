import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";
import { AppMarquee } from "@/components/landing/AppMarquee";
import { BeforeAfter } from "@/components/landing/BeforeAfter";
import { BeforeAfterArrow } from "@/components/landing/BeforeAfterArrow";
import { Faq } from "@/components/landing/Faq";
import { FinalCta } from "@/components/landing/FinalCta";
import { Hero } from "@/components/landing/Hero";
import { Methodology } from "@/components/landing/Methodology";
import { Pipeline } from "@/components/landing/Pipeline";
import { Principles } from "@/components/landing/Principles";
import { ProductivityBento } from "@/components/landing/ProductivityBento";
import { Projects } from "@/components/landing/Projects";
import { Quote } from "@/components/landing/Quote";
import { RoiSimulator } from "@/components/landing/RoiSimulator";
import { Services } from "@/components/landing/Services";
import { JsonLd } from "@/components/seo/JsonLd";
import { isLocale, localeMeta, localePath, pageAlternates, type Locale } from "@/i18n/config";
import { ogImage, siteName } from "@/lib/site";
import { getLandingData } from "@/server/landing";

export const revalidate = 3600;

function toLocale(lang: string): Locale {
  return isLocale(lang) ? lang : "fr";
}

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const locale = toLocale((await params).lang);
  const data = await getLandingData(locale);
  const { title, description } = data.content.seo;

  return {
    title,
    description,
    alternates: pageAlternates(locale, "/"),
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      title,
      description,
      locale: localeMeta[locale].ogLocale,
      type: "website",
      siteName,
      images: [ogImage],
      url: localePath(locale, "/"),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage.url],
    },
  };
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const locale = toLocale((await params).lang);
  const data = await getLandingData(locale);

  return (
    <PublicShell locale={locale} page="/" footer={data.content.footer}>
      <JsonLd description={data.content.seo.description} locale={locale} />
      <Hero hero={data.content.hero} />
      <AppMarquee />
      <BeforeAfterArrow />
      <BeforeAfter data={data.content.beforeAfter} locale={locale} />
      <Pipeline data={data.content.pipeline} locale={locale} />
      <Services data={data.content.services} locale={locale} />
      <RoiSimulator roi={data.roi} />
      <Methodology data={data.content.methodology} locale={locale} />
      <Projects projects={data.projects} locale={locale} />
      <ProductivityBento locale={locale} />
      <Faq />
      <Quote testimonials={data.testimonials} projects={data.projects} locale={locale} />
      <Principles data={data.content.principles} />
      <FinalCta locale={locale} />
    </PublicShell>
  );
}
