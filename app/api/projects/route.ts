import { NextResponse } from "next/server";
import { and, count, desc, eq, like, or } from "drizzle-orm";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { projects, users } from "@/lib/db/schema";
import { getEnv } from "@/lib/env";
import { verifyRepoAndGlmMd } from "@/lib/github";
import { buildSlug } from "@/lib/slug";
import { BADGES, awardBadge } from "@/lib/badges";

const PAGE_SIZE = 12;

const createProjectSchema = z.object({
  title: z.string().trim().min(3, "Mínimo 3 caracteres").max(120),
  description: z.string().trim().min(10, "Mínimo 10 caracteres").max(500),
  repoUrl: z
    .string()
    .trim()
    .url("Debe ser una URL válida")
    .regex(/^https:\/\/github\.com\/[^/]+\/[^/]+\/?$/, "Debe ser la URL de un repositorio de GitHub (https://github.com/usuario/repo)"),
  glmModel: z.string().trim().min(2).max(60),
  glmMdContent: z.string().min(1, "Pega el contenido de tu GLM.md").max(100_000),
});

/**
 * GET /api/projects?q=&modelo=&page=
 * Lista pública de proyectos aprobados con búsqueda y filtro por modelo GLM.
 */
export async function GET(request: Request) {
  const db = getDb();
  const url = new URL(request.url);
  const q = url.searchParams.get("q")?.trim() ?? "";
  const modelo = url.searchParams.get("modelo")?.trim() ?? "";
  const page = Math.max(1, Number.parseInt(url.searchParams.get("page") ?? "1", 10) || 1);

  const conditions = [eq(projects.status, "approved")];
  if (q) {
    const pattern = `%${q}%`;
    // SQLite/D1: LIKE ya es case-insensitive para ASCII.
    const search = or(like(projects.title, pattern), like(projects.description, pattern));
    if (search) conditions.push(search);
  }
  if (modelo) conditions.push(eq(projects.glmModel, modelo));
  const where = and(...conditions);

  const [{ total }] = await db.select({ total: count() }).from(projects).where(where);
  const items = await db
    .select({
      id: projects.id,
      slug: projects.slug,
      title: projects.title,
      description: projects.description,
      glmModel: projects.glmModel,
      glmMdVerified: projects.glmMdVerified,
      status: projects.status,
      createdAt: projects.createdAt,
      authorUsername: users.username,
      authorAvatarUrl: users.avatarUrl,
    })
    .from(projects)
    .innerJoin(users, eq(projects.userId, users.id))
    .where(where)
    .orderBy(desc(projects.createdAt))
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

  return NextResponse.json({ total, page, pageSize: PAGE_SIZE, items });
}

/**
 * POST /api/projects
 * Publica un proyecto. Antes de guardar verifica con la API de GitHub
 * (usando GITHUB_TOKEN) que el repositorio exista, sea público y que el
 * GLM.md enviado coincida con el del repositorio; el resultado se guarda
 * en glm_md_verified y el proyecto queda "pending" para moderación.
 */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Debes iniciar sesión con GitHub para publicar." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Cuerpo de la solicitud inválido." }, { status: 400 });
  }

  const parsed = createProjectSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const field = issue?.path.join(".") ?? "";
    return NextResponse.json(
      { error: issue ? `${field ? `${field}: ` : ""}${issue.message}` : "Datos inválidos." },
      { status: 400 },
    );
  }
  const data = parsed.data;

  const env = getEnv();
  const db = getDb();

  // 1) Verificación contra la API de GitHub (repo existe, público, GLM.md coincide).
  const verification = await verifyRepoAndGlmMd(env.GITHUB_TOKEN, data.repoUrl, data.glmMdContent);
  if (!verification.ok) {
    return NextResponse.json({ error: verification.message }, { status: 422 });
  }

  const repoUrlNormalized = `https://github.com/${verification.repoFullName}`;

  // 2) Un mismo usuario no puede tener dos proyectos aprobados del mismo repo.
  //    Si ya tiene uno pendiente/rechazado del mismo repo, lo reemplazamos.
  const [existing] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.userId, session.id), eq(projects.repoUrl, repoUrlNormalized)));

  if (existing && existing.status === "approved") {
    return NextResponse.json(
      { error: "Ya tienes un proyecto aprobado con este repositorio." },
      { status: 409 },
    );
  }

  const now = new Date();
  let savedProject;
  if (existing) {
    const [updated] = await db
      .update(projects)
      .set({
        title: data.title,
        description: data.description,
        glmModel: data.glmModel,
        glmMdContent: data.glmMdContent,
        glmMdVerified: verification.verified,
        status: "pending",
        updatedAt: now,
      })
      .where(eq(projects.id, existing.id))
      .returning();
    savedProject = updated;
  } else {
    const [created] = await db
      .insert(projects)
      .values({
        userId: session.id,
        slug: buildSlug(data.title),
        title: data.title,
        description: data.description,
        repoUrl: repoUrlNormalized,
        glmModel: data.glmModel,
        glmMdContent: data.glmMdContent,
        glmMdVerified: verification.verified,
        status: "pending",
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    savedProject = created;
    await awardBadge(db, session.id, BADGES.primerProyecto);
  }

  if (!savedProject) {
    return NextResponse.json({ error: "No se pudo guardar el proyecto. Intenta de nuevo." }, { status: 500 });
  }

  if (verification.verified) {
    await awardBadge(db, session.id, BADGES.glmVerificado);
  }

  return NextResponse.json(
    {
      ok: true,
      slug: savedProject.slug,
      verified: verification.verified,
      message: verification.verified
        ? "Proyecto publicado: tu GLM.md coincide con el del repositorio. Quedó en cola de revisión."
        : "Proyecto publicado, pero el GLM.md enviado NO coincide con el de tu repositorio. Revisa las diferencias y vuelve a enviarlo. Quedó en cola de revisión.",
    },
    { status: existing ? 200 : 201 },
  );
}
