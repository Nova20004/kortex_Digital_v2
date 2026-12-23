import Link from "next/link";
import { EmptyState, buttonStyles } from "@/components/admin/ui";

export default function ProjectNotFound() {
  return (
    <EmptyState title="Projet introuvable">
      <p>Il a peut-être été supprimé.</p>
      <Link href="/admin/projects" className={`${buttonStyles.secondary} mt-4`}>
        Retour aux projets
      </Link>
    </EmptyState>
  );
}
