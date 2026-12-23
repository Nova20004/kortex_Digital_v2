import Link from "next/link";
import { EmptyState, buttonStyles } from "@/components/admin/ui";

export default function LeadNotFound() {
  return (
    <EmptyState title="Lead introuvable">
      <p>Le lien est peut-être incomplet, ou la demande a été supprimée.</p>
      <Link href="/admin/leads" className={`${buttonStyles.secondary} mt-4`}>
        Retour aux leads
      </Link>
    </EmptyState>
  );
}
