import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { challenges, projects, submissions } from "@/lib/db/schema";
import { BADGES, awardBadge } from "@/lib/badges";

const submissionSchema = z.object({
  projectId: z.number().int().positive(),
  challengeId: z.number().int().positive(),
  notes: z.string().trim().max(300).optional(),
});

function challengeIsOpen(isActive: boolean, endsAt: Date | null): boolean {
  if (!isActive) return false;
  if (!endsAt) return true;
  return endsAt.getTime() > Date.now();
}

/**
 * POST /api/submissions
 * Inscribe un proyecto del usuario (debe estar aprobado) en un desafío activo.
 * Cada pareja (desafío, proyecto) es única.
 */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Cuerpo de la solicitud inválido." }, { status: 400 });
  }

  const parsed = submissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos: revisa projectId, challengeId y notes." }, { status: 400 });
  }
  const { projectId, challengeId, notes } = parsed.data;

  const db = getDb();

  const [project] = await db.select().from(projects).where(eq(projects.id, projectId));
  if (!project) {
    return NextResponse.json({ error: "El proyecto no existe." }, { status: 404 });
  }
  if (project.userId !== session.id) {
    return NextResponse.json({ error: "Solo puedes inscribir tus propios proyectos." }, { status: 403 });
  }
  if (project.status !== "approved") {
    return NextResponse.json(
      { error: "Solo puedes inscribir proyectos aprobados por la moderación." },
      { status: 400 },
    );
  }

  const [challenge] = await db.select().from(challenges).where(eq(challenges.id, challengeId));
  if (!challenge) {
    return NextResponse.json({ error: "El desafío no existe." }, { status: 404 });
  }
  if (!challengeIsOpen(challenge.isActive, challenge.endsAt)) {
    return NextResponse.json({ error: "Este desafío ya finalizó o está inactivo." }, { status: 400 });
  }

  const [existingPair] = await db
    .select({ id: submissions.id })
    .from(submissions)
    .where(and(eq(submissions.challengeId, challengeId), eq(submissions.projectId, projectId)));
  if (existingPair) {
    return NextResponse.json({ error: "Ya inscribiste este proyecto en ese desafío." }, { status: 409 });
  }

  const [created] = await db
    .insert(submissions)
    .values({
      challengeId,
      projectId,
      userId: session.id,
      notes: notes && notes.length > 0 ? notes : null,
      createdAt: new Date(),
    })
    .returning({ id: submissions.id });

  await awardBadge(db, session.id, BADGES.desafiante);

  return NextResponse.json(
    {
      ok: true,
      id: created?.id ?? null,
      message: `Proyecto inscrito en "${challenge.title}". ¡A conseguir votos!`,
    },
    { status: 201 },
  );
}
