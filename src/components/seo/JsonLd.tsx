import { localeMeta, localePath, type Locale } from "@/i18n/config";
import { faqByLocale } from "@/lib/faq";
import { absoluteUrl, siteName } from "@/lib/site";

type JsonLdProps = {
  description: string;
  locale: Locale;
};

const services: Record<Locale, { knowsAbout: string[]; catalog: string; offers: string[] }> = {
  fr: {
    knowsAbout: ["Odoo ERP", "n8n", "Make", "Agents IA", "Automatisation des processus"],
    catalog: "Services",
    offers: ["Intégration Odoo sur-mesure", "Automatisation n8n / Make", "Agents IA B2B", "Audit et diagnostic des flux"],
  },
  en: {
    knowsAbout: ["Odoo ERP", "n8n", "Make", "AI agents", "Process automation"],
    catalog: "Services",
    offers: ["Custom Odoo integration", "n8n / Make automation", "B2B AI agents", "Flow audit and diagnostic"],
  },
};

function serialize(data: unknown): string {
  // Empêche la fermeture prématurée du <script> si un contenu éditable contient "</script>".
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function JsonLd({ description, locale }: JsonLdProps) {
  const root = absoluteUrl("/");
  const home = absoluteUrl(localePath(locale, "/"));
  const organizationId = `${root}#organization`;
  const inLanguage = localeMeta[locale].hreflang;
  const copy = services[locale];

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organizationId,
        name: siteName,
        url: root,
        logo: absoluteUrl("/images/logo.png"),
        description,
      },
      {
        "@type": "WebSite",
        "@id": `${home}#website`,
        name: siteName,
        url: home,
        inLanguage,
        publisher: { "@id": organizationId },
      },
      {
        "@type": "ProfessionalService",
        "@id": `${home}#service`,
        name: siteName,
        url: home,
        image: absoluteUrl("/opengraph-image"),
        description,
        areaServed: { "@type": "Country", name: "France" },
        parentOrganization: { "@id": organizationId },
        knowsAbout: copy.knowsAbout,
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: copy.catalog,
          itemListElement: copy.offers.map((name) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name, provider: { "@id": organizationId } },
          })),
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${home}#faq`,
        inLanguage,
        mainEntity: faqByLocale[locale].map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialize(graph) }} />;
}
