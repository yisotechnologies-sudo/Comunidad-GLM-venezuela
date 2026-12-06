import { count, desc, eq, sql } from "drizzle-orm";
import AdminModeration, { type AdminProjectRow } from "@/components/AdminModeration";
import ChallengeForm from "@/components/ChallengeForm";
import { requireAdminPage } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { challenges, projects, users } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Panel de administración",
};

export default async function AdminPage() {
  await requireAdminPage();
  const db = getDb();

  const rows = await db
    .select({ project: projects, author: users })
    .from(projects)
    .innerJoin(users, eq(projects.userId, users.id))
    .orderBy(
      sql`CASE WHEN ${projects.status} = 'pending' THEN 0 WHEN ${projects.status} = 'approved' THEN 1 ELSE 2 END`,
      desc(projects.createdAt),
    );

  const [[pendientes], [aprobados], [rechazados]] = await Promise.all([
    db.select({ value: count() }).from(projects).where(eq(projects.status, "pending")),
    db.select({ value: count() }).from(projects).where(eq(projects.status, "approved")),
    db.select({ value: count() }).from(projects).where(eq(projects.status, "rejected")),
  ]);

  const desafios = await db.select().from(challenges).orderBy(desc(challenges.createdAt));

  const adminRows: AdminProjectRow[] = rows.map(({ project, author }) => ({
    id: project.id,
    slug: project.slug,
    title: project.title,
    description: project.description,
    repoUrl: project.repoUrl,
    glmModel: project.glmModel,
    glmMdVerified: project.glmMdVerified,
    status: project.status,
    fecha: new Date(project.createdAt).toLocaleDateString("es-VE", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }),
    authorUsername: author.username,
    glmMdContent: project.glmMdContent,
  }));

  return (
    <>
      <header className="mb-4">
        <h1 className="glm-section-title h2 mb-2">
          <i className="bi bi-shield-lock text-warning me-2" aria-hidden="true" />
          Panel de administración
        </h1>
        <p className="text-body-secondary mb-0">
          Ruta protegida: solo usuarios con <code>is_admin = 1</code> en la base de datos. Revisa el
          GLM.md de cada proyecto antes de aprobarlo.
        </p>
      </header>

      <div className="row g-3 mb-4">
        <div className="col-4">
          <div className="glm-stat">
            <span className="glm-stat-icon" aria-hidden="true">
              <i className="bi bi-hourglass-split" />
            </span>
            <span>
              <span className="glm-stat-value d-block">{pendientes.value}</span>
              <span className="glm-stat-label">En revisión</span>
            </span>
          </div>
        </div>
        <div className="col-4">
          <div className="glm-stat">
            <span className="glm-stat-icon" aria-hidden="true">
              <i className="bi bi-check-circle" />
            </span>
            <span>
              <span className="glm-stat-value d-block">{aprobados.value}</span>
              <span className="glm-stat-label">Aprobados</span>
            </span>
          </div>
        </div>
        <div className="col-4">
          <div className="glm-stat">
            <span className="glm-stat-icon" aria-hidden="true">
              <i className="bi bi-x-circle" />
            </span>
            <span>
              <span className="glm-stat-value d-block">{rechazados.value}</span>
              <span className="glm-stat-label">Rechazados</span>
            </span>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-12 col-xl-8">
          <section className="glm-card p-3 p-md-4">
            <h2 className="h5 fw-semibold mb-4">
              <i className="bi bi-inboxes me-2 text-primary" aria-hidden="true" />
              Moderación de proyectos
            </h2>
            <AdminModeration projects={adminRows} />
          </section>
        </div>

        <div className="col-12 col-xl-4">
          <aside className="d-flex flex-column gap-4">
            <section className="glm-card p-3 p-md-4">
              <h2 className="h5 fw-semibold mb-3">
                <i className="bi bi-trophy me-2 text-primary" aria-hidden="true" />
                Crear desafío
              </h2>
              <ChallengeForm />
            </section>

            <section className="glm-card p-3 p-md-4">
              <h2 className="h5 fw-semibold mb-3">
                <i className="bi bi-list-check me-2 text-primary" aria-hidden="true" />
                Desafíos ({desafios.length})
              </h2>
              {desafios.length > 0 ? (
                <ul className="list-unstyled d-flex flex-column gap-2 mb-0 small">
                  {desafios.map((challenge) => {
                    const cierre = challenge.endsAt
                      ? new Date(challenge.endsAt).toLocaleDateString("es-VE", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })
                      : "sin cierre";
                    return (
                      <li
                        key={challenge.id}
                        className="d-flex align-items-center justify-content-between gap-2 border-bottom pb-2 mb-1"
                      >
                        <span className="text-truncate fw-semibold">{challenge.title}</span>
                        <span className={`glm-status ${challenge.isActive ? "glm-status-approved" : "glm-status-rejected"}`}>
                          {challenge.isActive ? `Activo · ${cierre}` : "Inactivo"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="small text-body-secondary mb-0">Todavía no hay desafíos creados.</p>
              )}
            </section>
          </aside>
        </div>
      </div>
    </>
  );
}
