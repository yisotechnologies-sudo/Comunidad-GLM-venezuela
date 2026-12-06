import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getSession, isAdminUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { projects } from "@/lib/db/schema";

const moderationSchema = z.object({
  action: z.enum(["approve", "reject"]),
});

/**
 * POST /api/admin/projects/[id]/moderate
 * Aprueba o rechaza un proyecto. Protegido: requiere sesión y
 * is_admin = 1 verificado contra la base de datos.
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  }
  if (!(await isAdminUser(session.id))) {
    return NextResponse.json({ error: "No tienes permisos de administrador." }, { status: 403 });
  }

  const { id } = await params;
  const projectId = Number.parseInt(id, 10);
  if (!Number.isInteger(projectId) || projectId <= 0) {
    return NextResponse.json({ error: "Id de proyecto inválido." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Cuerpo de la solicitud inválido." }, { status: 400 });
  }

  const parsed = moderationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Acción inválida: usa approve o reject." }, { status: 400 });
  }

  const status = parsed.data.action === "approve" ? "approved" : "rejected";
  const db = getDb();

  const [updated] = await db
    .update(projects)
    .set({ status, updatedAt: new Date() })
    .where(eq(projects.id, projectId))
    .returning({ id: projects.id, status: projects.status });

  if (!updated) {
    return NextResponse.json({ error: "Proyecto no encontrado." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, id: updated.id, status: updated.status });
}
