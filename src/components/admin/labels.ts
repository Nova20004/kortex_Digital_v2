export const roleLabels = { ADMIN: "Administrateur", EDITOR: "Éditeur", VIEWER: "Lecteur" } as const;

export const roleDescriptions = {
  ADMIN: "Tout, y compris le webhook et les comptes.",
  EDITOR: "Contenu, ROI, projets, leads et export CSV.",
  VIEWER: "Consultation seule de l'espace admin.",
} as const;

export const leadStatusLabels = {
  NEW: "Nouveau",
  CONTACTED: "Contacté",
  QUALIFIED: "Qualifié",
  ARCHIVED: "Archivé",
} as const;

export const leadStatusTones = {
  NEW: "bg-blue-50 text-blue-800 ring-blue-200",
  CONTACTED: "bg-amber-50 text-amber-800 ring-amber-200",
  QUALIFIED: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  ARCHIVED: "bg-slate-100 text-slate-600 ring-slate-200",
} as const;

export const leadTypeLabels = { DIAGNOSTIC: "Diagnostic", AUDIT: "Audit 20 min" } as const;

export const leadPageLabels: Record<string, string> = {
  "/": "Accueil",
  "/cas-clients": "Cas clients",
  "/tarification": "Tarification",
};

export const localeLabels: Record<string, string> = { fr: "Français", en: "Anglais" };

export const projectCategoryLabels = { ODOO: "Odoo ERP", N8N: "n8n / Make", AI: "Agents IA" } as const;

export const projectCategoryTones = {
  ODOO: "bg-[#f6eef4] text-[var(--color-odoo)] ring-[#e6d3e1]",
  N8N: "bg-blue-50 text-blue-800 ring-blue-200",
  AI: "bg-emerald-50 text-emerald-800 ring-emerald-200",
} as const;

export const projectStatusLabels = { DRAFT: "Brouillon", PUBLISHED: "Publié" } as const;

export const auditActionLabels: Record<string, string> = {
  "auth.login": "Connexion",
  "auth.login_failed": "Échec de connexion",
  "auth.logout": "Déconnexion",
  "lead.update": "Lead mis à jour",
  "lead.export": "Export CSV des leads",
  "project.create": "Projet créé",
  "project.update": "Projet modifié",
  "project.delete": "Projet supprimé",
  "project.publish": "Projet publié",
  "project.unpublish": "Projet dépublié",
  "project.reorder": "Ordre des projets modifié",
  "testimonial.create": "Retour client créé",
  "testimonial.update": "Retour client modifié",
  "testimonial.delete": "Retour client supprimé",
  "testimonial.publish": "Retour client publié",
  "testimonial.unpublish": "Retour client dépublié",
  "testimonial.reorder": "Ordre des retours clients modifié",
  "siteContent.update": "Contenu modifié",
  "roiConfig.update": "Simulateur ROI modifié",
  "site.revalidate": "Page publique régénérée",
  "webhook.update": "Webhook modifié",
  "webhook.test": "Webhook testé",
  "user.create": "Utilisateur créé",
  "user.update": "Utilisateur modifié",
  "user.password_reset": "Mot de passe réinitialisé",
  "user.delete": "Utilisateur supprimé",
};

export const auditEntityLabels: Record<string, string> = {
  auth: "Authentification",
  lead: "Leads",
  project: "Projets",
  testimonial: "Retours clients",
  siteContent: "Contenu",
  roiConfig: "Simulateur ROI",
  site: "Site public",
  webhook: "Webhook",
  user: "Utilisateurs",
};

export const dateTimeFormat = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Europe/Paris",
});

export const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "Europe/Paris" });
