export type FaqItem = {
  q: string;
  a: string;
};

export const faqItems: FaqItem[] = [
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
];
