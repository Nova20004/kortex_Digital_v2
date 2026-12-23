import { localePath } from "@/i18n/config";
import { defaultContent } from "@/lib/content";
import { faqItems } from "@/lib/faq";
import { absoluteUrl, siteName } from "@/lib/site";

export const dynamic = "force-static";

function buildLlmsTxt(): string {
  const { seo, services, methodology, principles } = defaultContent;

  return [
    `# ${siteName}`,
    "",
    `> ${seo.description}`,
    "",
    "Cabinet français d'intégration Odoo ERP, d'automatisation des processus (n8n, Make) et d'agents IA pour PME B2B. Modèle hybride : un interlocuteur senior dédié, avec la capacité d'une équipe quand le projet l'exige.",
    "",
    "## Services",
    ...services.cards.map((card) => `- ${card.title} : ${card.text}`),
    "",
    "## Méthode",
    ...methodology.steps.map((step) => `- ${step.code}. ${step.title} : ${step.text}`),
    "",
    "## Principes",
    ...principles.items.map((item) => `- ${item.title} : ${item.text}`),
    "",
    "## Questions fréquentes",
    ...faqItems.map((item) => `- ${item.q} ${item.a}`),
    "",
    "## Liens",
    `- [Accueil](${absoluteUrl("/")}) : présentation, simulateur de ROI, cas clients et demande de diagnostic gratuit`,
    `- [Cas clients](${absoluteUrl(localePath("fr", "/cas-clients"))}) : projets livrés, retours clients et satisfaction`,
    `- [Tarification](${absoluteUrl(localePath("fr", "/tarification"))}) : propositions indicatives et calculateur de réduction des coûts`,
    `- [English version](${absoluteUrl(localePath("en", "/"))}) : [Case studies](${absoluteUrl(localePath("en", "/cas-clients"))}), [Pricing](${absoluteUrl(localePath("en", "/tarification"))})`,
    `- [Plan du site](${absoluteUrl("/sitemap.xml")})`,
    "",
  ].join("\n");
}

export function GET(): Response {
  return new Response(buildLlmsTxt(), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
