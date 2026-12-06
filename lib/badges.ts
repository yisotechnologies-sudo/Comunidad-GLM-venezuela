import { eq } from "drizzle-orm";
import type { Db } from "@/lib/db";
import { badges, userBadges } from "@/lib/db/schema";

export interface BadgeDefinition {
  slug: string;
  name: string;
  description: string;
  icon: string;
}

/** Catálogo de insignias que la plataforma otorga automáticamente. */
export const BADGES = {
  primerProyecto: {
    slug: "primer-proyecto",
    name: "Primer proyecto",
    description: "Publicaste tu primer proyecto hecho con GLM.",
    icon: "bi-rocket-takeoff",
  },
  glmVerificado: {
    slug: "glm-verificado",
    name: "GLM.md verificado",
    description: "Tu GLM.md coincidió con el de tu repositorio de GitHub.",
    icon: "bi-patch-check-fill",
  },
  desafiante: {
    slug: "desafiante",
    name: "Desafiante",
    description: "Inscribiste un proyecto en un desafío de la comunidad.",
    icon: "bi-trophy",
  },
  vozComunidad: {
    slug: "voz-comunidad",
    name: "Voz de la comunidad",
    description: "Emitiste tu primer voto en un desafío.",
    icon: "bi-hand-thumbs-up-fill",
  },
} as const satisfies Record<string, BadgeDefinition>;

/**
 * Otorga una insignia a un usuario. Crea la insignia en el catálogo si aún
 * no existe y no duplica la asignación (índice único user/badge).
 */
export async function awardBadge(db: Db, userId: number, definition: BadgeDefinition): Promise<void> {
  let [badge] = await db.select({ id: badges.id }).from(badges).where(eq(badges.slug, definition.slug));
  if (!badge) {
    [badge] = await db
      .insert(badges)
      .values({
        slug: definition.slug,
        name: definition.name,
        description: definition.description,
        icon: definition.icon,
      })
      .returning({ id: badges.id });
  }
  if (!badge) return;
  await db.insert(userBadges).values({ userId, badgeId: badge.id }).onConflictDoNothing();
}
