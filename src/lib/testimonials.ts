import type { Locale } from "@/i18n/config";
import type { LandingContent, ProjectCategory } from "@/lib/content";

export type Testimonial = {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
  /** Satisfaction déclarée, de 0 à 100. */
  satisfaction: number;
  category: ProjectCategory;
  /** Témoignage illustratif (badge "Exemple"), à remplacer par de vrais retours via l'admin (Lot 3B). */
  isExample: boolean;
};

const examples: Record<Locale, Testimonial[]> = {
  fr: [
    {
      id: "example-whatsapp",
      quote: "Les demandes WhatsApp arrivent qualifiées dans Odoo. Nos devis partent dans l'heure au lieu du lendemain.",
      author: "Responsable commercial",
      role: "Direction commerciale",
      company: "Distributeur de matériel",
      satisfaction: 94,
      category: "N8N",
      isExample: true,
    },
    {
      id: "example-atelier",
      quote: "L'atelier et les ventes regardent enfin les mêmes ordres de fabrication, en temps réel.",
      author: "Directeur industriel",
      role: "Production",
      company: "PME industrielle",
      satisfaction: 92,
      category: "ODOO",
      isExample: true,
    },
    {
      id: "example-support",
      quote: "L'agent IA traite près de la moitié des tickets simples. L'équipe se concentre sur les vrais sujets clients.",
      author: "Responsable support",
      role: "Service client",
      company: "Éditeur B2B",
      satisfaction: 90,
      category: "AI",
      isExample: true,
    },
  ],
  en: [
    {
      id: "example-whatsapp",
      quote: "WhatsApp requests land in Odoo already qualified. Our quotes go out within the hour instead of the next day.",
      author: "Sales manager",
      role: "Sales",
      company: "Equipment distributor",
      satisfaction: 94,
      category: "N8N",
      isExample: true,
    },
    {
      id: "example-atelier",
      quote: "The workshop and sales finally look at the same manufacturing orders, in real time.",
      author: "Industrial director",
      role: "Production",
      company: "Manufacturing SME",
      satisfaction: 92,
      category: "ODOO",
      isExample: true,
    },
    {
      id: "example-support",
      quote: "The AI agent handles almost half of the simple tickets. The team focuses on real customer issues.",
      author: "Support manager",
      role: "Customer service",
      company: "B2B software vendor",
      satisfaction: 90,
      category: "AI",
      isExample: true,
    },
  ],
};

/**
 * Retours clients affichés sur la page Cas clients : la citation éditable de la landing en tête,
 * puis des exemples illustratifs, explicitement badgés, en attendant le CRUD admin du Lot 3B.
 */
export function getTestimonials(locale: Locale, quote: LandingContent["quote"]): Testimonial[] {
  return [
    {
      id: "landing-quote",
      quote: quote.text,
      author: quote.author,
      role: quote.role,
      company: quote.role,
      satisfaction: 96,
      category: "ODOO",
      isExample: false,
    },
    ...examples[locale],
  ];
}

export function averageSatisfaction(testimonials: Pick<Testimonial, "satisfaction">[]): number {
  if (testimonials.length === 0) return 0;
  const total = testimonials.reduce((sum, item) => sum + item.satisfaction, 0);
  return Math.round(total / testimonials.length);
}
