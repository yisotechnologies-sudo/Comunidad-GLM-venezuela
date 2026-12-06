import { NextResponse } from "next/server";
import { and, count, eq } from "drizzle-orm";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { challenges, submissions, votes } from "@/lib/db/schema";
import { BADGES, awardBadge } from "@/lib/badges";

const voteSchema = z.object({
  submissionId: z.number().int().positive(),
});

/**
 * POST /api/votes
 * Alterna el voto del usuario sobre una inscripción de un desafío activo.
 * Responde { voted, votes } para que la UI actualice el contador.
 */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Debes iniciar sesión para votar." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Cuerpo de la solicitud inválido." }, { status: 400 });
  }

  const parsed = voteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "submissionId inválido." }, { status: 400 });
  }
  const { submissionId } = parsed.data;

  const db = getDb();

  const [target] = await db
    .select({
      submissionId: submissions.id,
      isActive: challenges.isActive,
      endsAt: challenges.endsAt,
    })
    .from(submissions)
    .innerJoin(challenges, eq(submissions.challengeId, challenges.id))
    .where(eq(submissions.id, submissionId));
  if (!target) {
    return NextResponse.json({ error: "La inscripción no existe." }, { status: 404 });
  }
  const challengeOpen = target.isActive && (!target.endsAt || target.endsAt.getTime() > Date.now());
  if (!challengeOpen) {
    return NextResponse.json({ error: "Este desafío ya no acepta votos." }, { status: 400 });
  }

  const [existing] = await db
    .select({ id: votes.id })
    .from(votes)
    .where(and(eq(votes.submissionId, submissionId), eq(votes.userId, session.id)));

  let voted: boolean;
  if (existing) {
    await db.delete(votes).where(eq(votes.id, existing.id));
    voted = false;
  } else {
    await db
      .insert(votes)
      .values({ submissionId, userId: session.id, createdAt: new Date() })
      .onConflictDoNothing();
    voted = true;
    await awardBadge(db, session.id, BADGES.vozComunidad);
  }

  const [{ total }] = await db.select({ total: count() }).from(votes).where(eq(votes.submissionId, submissionId));
  return NextResponse.json({ ok: true, voted, votes: total });
}
