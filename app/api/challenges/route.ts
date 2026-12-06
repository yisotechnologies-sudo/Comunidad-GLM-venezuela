import { NextResponse } from "next/server";
import { desc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { getSession, isAdminUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { challenges, submissions } from "@/lib/db/schema";
import { buildSlug } from "@/lib/slug";

const createChallengeSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(1000),
  endsAt: z.string().optional(),
});

/**
 * GET /api/challenges
 * Lista de desafíos con su número de inscripciones.
 */
export async function GET() {
  const db = getDb();
  const rows = await db
    .select({
      id: challenges.id,
      slug: challenges.slug,
      title: challenges.title,
      description: challenges.description,
      startsAt: challenges.startsAt,
      endsAt: challenges.endsAt,
      isActive: challenges.isActive,
      createdAt: challenges.createdAt,
      submissionCount: sql<number>`count(distinct ${submissions.id})`.mapWith(Number),
    })
    .from(challenges)
    .leftJoin(submissions, eq(submissions.challengeId, challenges.id))
    .groupBy(challenges.id)
    .orderBy(desc(challenges.createdAt));

  return NextResponse.json({ items: rows });
}

/**
 * POST /api/challenges
 * Crea un desafío (solo administradores con is_admin = 1 en D1).
 */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  }
  if (!(await isAdminUser(session.id))) {
    return NextResponse.json({ error: "No tienes permisos de administrador." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Cuerpo de la solicitud inválido." }, { status: 400 });
  }

  const parsed = createChallengeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Título y descripción son obligatorios." }, { status: 400 });
  }

  let endsAt: Date | null = null;
  if (parsed.data.endsAt) {
    const parsedDate = new Date(parsed.data.endsAt);
    if (Number.isNaN(parsedDate.getTime())) {
      return NextResponse.json({ error: "La fecha de cierre no es válida." }, { status: 400 });
    }
    endsAt = parsedDate;
  }

  const db = getDb();
  const [created] = await db
    .insert(challenges)
    .values({
      slug: buildSlug(parsed.data.title),
      title: parsed.data.title,
      description: parsed.data.description,
      startsAt: new Date(),
      endsAt,
      isActive: true,
      createdAt: new Date(),
    })
    .returning({ id: challenges.id, slug: challenges.slug });

  return NextResponse.json({ ok: true, id: created?.id ?? null, slug: created?.slug ?? null }, { status: 201 });
}
