import { faqItems } from "@/lib/faq";
import { absoluteUrl, siteLocale, siteName } from "@/lib/site";

type JsonLdProps = {
  description: string;
};

function serialize(data: unknown): string {
  // Empêche la fermeture prématurée du <script> si un contenu éditable contient "</script>".
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function JsonLd({ description }: JsonLdProps) {
  const home = absoluteUrl("/");
  const organizationId = `${home}#organization`;

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organizationId,
        name: siteName,
        url: home,
        logo: absoluteUrl("/images/logo.png"),
        description,
      },
      {
        "@type": "WebSite",
        "@id": `${home}#website`,
        name: siteName,
        url: home,
        inLanguage: siteLocale,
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
        knowsAbout: ["Odoo ERP", "n8n", "Make", "Agents IA", "Automatisation des processus"],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Services",
          itemListElement: [
            "Intégration Odoo sur-mesure",
            "Automatisation n8n / Make",
            "Agents IA B2B",
            "Audit et diagnostic des flux",
          ].map((name) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name, provider: { "@id": organizationId } },
          })),
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${home}#faq`,
        inLanguage: siteLocale,
        mainEntity: faqItems.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialize(graph) }} />;
}
