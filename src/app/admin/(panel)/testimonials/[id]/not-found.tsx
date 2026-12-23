import Link from "next/link";
import { EmptyState, buttonStyles } from "@/components/admin/ui";

export default function TestimonialNotFound() {
  return (
    <EmptyState title="Retour client introuvable">
      <p>Il a peut-être été supprimé.</p>
      <Link href="/admin/testimonials" className={`${buttonStyles.secondary} mt-4`}>
        Retour à la liste
      </Link>
    </EmptyState>
  );
}
