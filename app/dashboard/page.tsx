import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import ProjectForm from "@/components/ProjectForm";
import StatusBadge from "@/components/StatusBadge";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { badges, challenges, projects, userBadges } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const session = await requireUser();
  const db = getDb();

  const [myProjects, myBadges, [activos]] = await Promise.all([
    db.select().from(projects).where(eq(projects.userId, session.id)).orderBy(desc(projects.createdAt)),
    db
      .select({
        id: userBadges.id,
        name: badges.name,
        description: badges.description,
        icon: badges.icon,
        awardedAt: userBadges.awardedAt,
      })
      .from(userBadges)
      .innerJoin(badges, eq(userBadges.badgeId, badges.id))
      .where(eq(userBadges.userId, session.id))
      .orderBy(desc(userBadges.awardedAt)),
    db.select({ value: count() }).from(challenges).where(eq(challenges.isActive, true)),
  ]);

  const aprobadosCount = myProjects.filter((p) => p.status === "approved").length;
  const pendientesCount = myProjects.filter((p) => p.status === "pending").length;

  return (
    <>
      <header className="glm-card p-3 p-md-4 mb-4">
        <div className="d-flex flex-wrap align-items-center gap-3">
          {session.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={session.avatarUrl}
              alt={`Avatar de ${session.username}`}
              width={56}
              height={56}
              className="rounded-circle glm-avatar"
            />
          ) : (
            <i className="bi bi-person-circle" style={{ fontSize: "3rem" }} aria-hidden="true" />
          )}
          <div className="flex-grow-1">
            <h1 className="h4 fw-bold mb-1">
              Hola, @{session.username}
              {session.isAdmin ? (
                <span className="glm-status glm-status-pending ms-2">
                  <i className="bi bi-shield-lock me-1" aria-hidden="true" />
                  Admin
                </span>
              ) : null}
            </h1>
            <p className="small text-body-secondary mb-0">
              {myProjects.length} {myProjects.length === 1 ? "proyecto publicado" : "proyectos publicados"} ·{" "}
              {aprobadosCount} aprobados · {pendientesCount} en revisión ·{" "}
              <Link href="/#desafios" className="glm-inline-link">
                {activos.value} {activos.value === 1 ? "desafío activo" : "desafíos activos"}
              </Link>
            </p>
          </div>
          <Link href="/proyectos" className="btn btn-outline-light btn-sm">
            <i className="bi bi-grid-3x3-gap me-1" aria-hidden="true" />
            Galería
          </Link>
        </div>
      </header>

      <div className="row g-4">
        <div className="col-12 col-lg-7">
          <section className="glm-card p-3 p-md-4">
            <h2 className="h5 fw-semibold mb-1">
              <i className="bi bi-cloud-arrow-up me-2 text-primary" aria-hidden="true" />
              Publicar nuevo proyecto
            </h2>
            <p className="small text-body-secondary mb-4">
              Verificamos tu repositorio y tu GLM.md con la API de GitHub antes de guardar. El proyecto
              queda en cola de revisión y aparece en la galería cuando la moderación lo aprueba.
            </p>
            <ProjectForm />
          </section>
        </div>

        <div className="col-12 col-lg-5">
          <aside className="d-flex flex-column gap-4">
            <section className="glm-card p-3 p-md-4">
              <h2 className="h6 fw-semibold mb-3">
                <i className="bi bi-award me-2 text-primary" aria-hidden="true" />
                Mis insignias ({myBadges.length})
              </h2>
              {myBadges.length > 0 ? (
                <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
                  {myBadges.map((badge) => (
                    <li key={badge.id} className="glm-badge-chip">
                      <span className="glm-badge-icon" aria-hidden="true">
                        <i className={`bi ${badge.icon}`} />
                      </span>
                      <span>
                        <span className="fw-semibold d-block small">{badge.name}</span>
                        <span className="text-body-secondary" style={{ fontSize: "0.78rem" }}>
                          {badge.description}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="small text-body-secondary mb-0">
                  Publica tu primer proyecto y verifica tu GLM.md para empezar a coleccionar insignias.
                </p>
              )}
            </section>

            <section className="glm-card p-3 p-md-4">
              <h2 className="h6 fw-semibold mb-3">
                <i className="bi bi-box-seam me-2 text-primary" aria-hidden="true" />
                Mis proyectos ({myProjects.length})
              </h2>
              {myProjects.length > 0 ? (
                <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
                  {myProjects.map((project) => (
                    <li
                      key={project.id}
                      className="d-flex align-items-center justify-content-between gap-2 border-bottom pb-2 mb-1"
                      style={{ borderColor: "var(--glm-border)" }}
                    >
                      <Link
                        href={`/proyectos/${project.slug}`}
                        className="glm-title-link small fw-semibold text-truncate"
                      >
                        {project.title}
                      </Link>
                      <StatusBadge status={project.status} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="small text-body-secondary mb-0">
                  Aún no has publicado nada. Usa el formulario para estrenar tu primer proyecto.
                </p>
              )}
            </section>

            <section className="glm-card p-3 p-md-4">
              <h2 className="h6 fw-semibold mb-2">
                <i className="bi bi-info-circle me-2 text-primary" aria-hidden="true" />
                ¿Cómo participas en desafíos?
              </h2>
              <p className="small text-body-secondary mb-0">
                Cuando la moderación aprueba un proyecto, entra a su página y encontrarás el bloque para
                inscribirlo en los desafíos activos. La comunidad vota las inscripciones y las
                inscripciones con más votos lideran el ranking.
              </p>
            </section>
          </aside>
        </div>
      </div>
    </>
  );
}
