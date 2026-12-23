import type { Metadata } from "next";
import { AppMarquee } from "@/components/landing/AppMarquee";
import { BeforeAfter } from "@/components/landing/BeforeAfter";
import { BeforeAfterArrow } from "@/components/landing/BeforeAfterArrow";
import { DiagnosticModal } from "@/components/landing/DiagnosticModal";
import { Faq } from "@/components/landing/Faq";
import { FinalCta } from "@/components/landing/FinalCta";
import { Footer } from "@/components/landing/Footer";
import { Hero } from "@/components/landing/Hero";
import { LeadModalProvider } from "@/components/landing/LeadModalProvider";
import { Methodology } from "@/components/landing/Methodology";
import { Navbar } from "@/components/landing/Navbar";
import { Pipeline } from "@/components/landing/Pipeline";
import { Principles } from "@/components/landing/Principles";
import { ProductivityBento } from "@/components/landing/ProductivityBento";
import { Projects } from "@/components/landing/Projects";
import { Quote } from "@/components/landing/Quote";
import { RoiSimulator } from "@/components/landing/RoiSimulator";
import { Services } from "@/components/landing/Services";
import { ScrollProgressBar } from "@/components/ui/MotionReveal";
import { getLandingData } from "@/server/landing";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const data = await getLandingData();
  const { title, description } = data.content.seo;

  return {
    title,
    description,
    alternates: {
      canonical: "/",
      languages: {
        "fr-FR": "/",
        "x-default": "/",
      },
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      title,
      description,
      locale: "fr_FR",
      type: "website",
      siteName: "Kortex Digital",
      url: "/",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function HomePage() {
  const data = await getLandingData();

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Kortex Digital",
    description: data.content.seo.description,
  };

  return (
    <LeadModalProvider>
      <div className="page-dots min-h-screen">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />

        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[var(--color-odoo)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Aller au contenu principal
        </a>

        <ScrollProgressBar />
        <Navbar />

        <main id="main-content" tabIndex={-1} className="overflow-x-clip outline-none">
          <Hero hero={data.content.hero} />
          <AppMarquee />
          <BeforeAfterArrow />
          <BeforeAfter data={data.content.beforeAfter} />
          <Pipeline data={data.content.pipeline} />
          <Services data={data.content.services} />
          <RoiSimulator roi={data.roi} />
          <Methodology data={data.content.methodology} />
          <Projects projects={data.projects} />
          <ProductivityBento />
          <Faq />
          <Quote data={data.content.quote} projects={data.projects} />
          <Principles data={data.content.principles} />
          <FinalCta />
        </main>

        <Footer footer={data.content.footer} />
      </div>
      <DiagnosticModal />
    </LeadModalProvider>
  );
}