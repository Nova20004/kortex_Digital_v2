import type { Locale } from "@/i18n/config";

export type FaqItem = {
  q: string;
  a: string;
};

/** Source unique de la FAQ, affichée par `Faq.tsx` et reprise dans le JSON-LD `FAQPage` de chaque langue. */
export const faqByLocale: Record<Locale, FaqItem[]> = {
  fr: [
    {
      q: "Faut-il déjà utiliser Odoo pour travailler avec vous ?",
      a: "Non. Nous intervenons aussi bien sur une première mise en place d'Odoo que sur une instance existante à fiabiliser ou à connecter.",
    },
    {
      q: "n8n ou Make : comment choisissez-vous ?",
      a: "Selon vos contraintes : hébergement souverain, volume d'exécutions, compétences internes. n8n est souvent privilégié pour l'auto-hébergement et la maîtrise des données.",
    },
    {
      q: "Les agents IA ont-ils accès à toutes nos données ?",
      a: "Non. Chaque agent n'accède qu'aux données nécessaires à sa tâche, avec des droits limités, une journalisation et une validation humaine sur les actions sensibles.",
    },
    {
      q: "Combien de temps avant les premiers gains ?",
      a: "Les gains rapides identifiés pendant l'audit sont généralement livrés en deux à quatre semaines. Un projet complet dure le plus souvent six à huit semaines.",
    },
    {
      q: "Que se passe-t-il si nous voulons internaliser ?",
      a: "Tout est documenté et vous appartient : code, scénarios, accès. Nous organisons la passation avec vos équipes ou votre futur partenaire.",
    },
  ],
  en: [
    {
      q: "Do we need to already use Odoo to work with you?",
      a: "No. We work both on first-time Odoo implementations and on existing instances that need to be made reliable or connected.",
    },
    {
      q: "n8n or Make: how do you choose?",
      a: "Based on your constraints: sovereign hosting, execution volume, in-house skills. n8n is often preferred for self-hosting and data control.",
    },
    {
      q: "Do AI agents have access to all our data?",
      a: "No. Each agent only accesses the data its task requires, with limited permissions, logging and human approval for sensitive actions.",
    },
    {
      q: "How long before the first gains?",
      a: "Quick wins identified during the audit are usually delivered within two to four weeks. A full project most often takes six to eight weeks.",
    },
    {
      q: "What if we want to bring it in-house?",
      a: "Everything is documented and belongs to you: code, scenarios, access. We organise the handover with your teams or your future partner.",
    },
  ],
};

export const faqItems: FaqItem[] = faqByLocale.fr;
