import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

/** Estado de moderación de un proyecto. */
export type ProjectStatus = "pending" | "approved" | "rejected";

/**
 * users — cuentas de la comunidad, creadas/actualizadas al iniciar sesión
 * con GitHub OAuth.
 */
export const users = sqliteTable(
  "users",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    githubId: integer("github_id").notNull(),
    username: text("username").notNull(),
    avatarUrl: text("avatar_url"),
    isAdmin: integer("is_admin", { mode: "boolean" }).notNull().default(false),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  },
  (table) => [
    uniqueIndex("users_github_id_uq").on(table.githubId),
    index("users_username_idx").on(table.username),
  ],
);

/**
 * projects — proyectos publicados. El corazón de la validación vive aquí:
 * glm_md_verified = true solo cuando el GLM.md enviado coincide con el del
 * repositorio (verificado contra la API de GitHub con GITHUB_TOKEN).
 */
export const projects = sqliteTable(
  "projects",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    repoUrl: text("repo_url").notNull(),
    glmModel: text("glm_model").notNull(),
    glmMdContent: text("glm_md_content").notNull(),
    glmMdVerified: integer("glm_md_verified", { mode: "boolean" }).notNull().default(false),
    status: text("status").$type<ProjectStatus>().notNull().default("pending"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
    updatedAt: integer("updated_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date())
      .$onUpdateFn(() => new Date()),
  },
  (table) => [
    uniqueIndex("projects_slug_uq").on(table.slug),
    index("projects_status_idx").on(table.status),
    index("projects_user_id_idx").on(table.userId),
    index("projects_repo_url_idx").on(table.repoUrl),
  ],
);

/**
 * badges — catálogo de insignias de la comunidad (primer proyecto,
 * GLM.md verificado, desafiante, voz de la comunidad...).
 */
export const badges = sqliteTable(
  "badges",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    description: text("description").notNull(),
    icon: text("icon").notNull().default("bi-award"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  },
  (table) => [uniqueIndex("badges_slug_uq").on(table.slug)],
);

/** user_badges — insignias otorgadas a cada usuario (relación N:M). */
export const userBadges = sqliteTable(
  "user_badges",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    badgeId: integer("badge_id")
      .notNull()
      .references(() => badges.id, { onDelete: "cascade" }),
    awardedAt: integer("awarded_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  },
  (table) => [
    uniqueIndex("user_badges_user_badge_uq").on(table.userId, table.badgeId),
    index("user_badges_user_id_idx").on(table.userId),
  ],
);

/** challenges — retos comunitarios por periodos (ej. "Mejor CLI con GLM-4.6"). */
export const challenges = sqliteTable(
  "challenges",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    startsAt: integer("starts_at", { mode: "timestamp" }),
    endsAt: integer("ends_at", { mode: "timestamp" }),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  },
  (table) => [uniqueIndex("challenges_slug_uq").on(table.slug)],
);

/** submissions — un proyecto aprobado inscrito en un desafío. */
export const submissions = sqliteTable(
  "submissions",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    challengeId: integer("challenge_id")
      .notNull()
      .references(() => challenges.id, { onDelete: "cascade" }),
    projectId: integer("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    notes: text("notes"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  },
  (table) => [
    uniqueIndex("submissions_challenge_project_uq").on(table.challengeId, table.projectId),
    index("submissions_challenge_idx").on(table.challengeId),
    index("submissions_project_idx").on(table.projectId),
  ],
);

/** votes — votos de la comunidad sobre inscripciones (1 voto por usuario). */
export const votes = sqliteTable(
  "votes",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    submissionId: integer("submission_id")
      .notNull()
      .references(() => submissions.id, { onDelete: "cascade" }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
  },
  (table) => [
    uniqueIndex("votes_submission_user_uq").on(table.submissionId, table.userId),
    index("votes_user_idx").on(table.userId),
  ],
);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;
export type Badge = typeof badges.$inferSelect;
export type UserBadge = typeof userBadges.$inferSelect;
export type Challenge = typeof challenges.$inferSelect;
export type Submission = typeof submissions.$inferSelect;
export type Vote = typeof votes.$inferSelect;
