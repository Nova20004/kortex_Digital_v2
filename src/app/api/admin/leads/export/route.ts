import { toCsv } from "@/lib/csv";
import { logAudit } from "@/server/audit";
import { AuthError, requireRole } from "@/server/auth";
import { leadWhere } from "@/server/admin-data";
import { getPrisma } from "@/server/db";
import { leadFilterSchema } from "@/server/schemas";

export const dynamic = "force-dynamic";

const MAX_ROWS = 10_000;
const STATUS_LABELS = { NEW: "Nouveau", CONTACTED: "Contacté", QUALIFIED: "Qualifié", ARCHIVED: "Archivé" } as const;
const TYPE_LABELS = { DIAGNOSTIC: "Diagnostic", AUDIT: "Audit" } as const;

function json(body: unknown, status: number) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function GET(request: Request) {
  let session;
  try {
    session = await requireRole("EDITOR");
  } catch (error) {
    if (error instanceof AuthError) return json({ error: error.code }, error.status);
    throw error;
  }

  const params = Object.fromEntries(new URL(request.url).searchParams);
  const filter = leadFilterSchema.pick({ status: true, type: true, q: true }).safeParse({
    status: params.status || undefined,
    type: params.type || undefined,
    q: params.q || undefined,
  });
  if (!filter.success) return json({ error: "VALIDATION_ERROR" }, 400);

  try {
    const leads = await getPrisma().lead.findMany({
      where: leadWhere(filter.data),
      orderBy: { createdAt: "desc" },
      take: MAX_ROWS,
    });

    const csv = toCsv(
      ["Date", "Type", "Statut", "Nom", "Email", "Entreprise", "Téléphone", "Message", "Notes internes", "Consentement"],
      leads.map((lead) => [
        lead.createdAt,
        TYPE_LABELS[lead.type],
        STATUS_LABELS[lead.status],
        lead.name,
        lead.email,
        lead.company,
        lead.phone,
        lead.message,
        lead.internalNotes,
        lead.consentAt,
      ]),
    );

    await logAudit({
      actorId: session.id,
      action: "lead.export",
      entityType: "lead",
      metadata: { count: leads.length, ...filter.data },
    });

    const stamp = new Date().toISOString().slice(0, 10);
    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="kortex-leads-${stamp}.csv"`,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    console.error("[admin] lead export failed");
    return json({ error: "INTERNAL_ERROR" }, 500);
  }
}
