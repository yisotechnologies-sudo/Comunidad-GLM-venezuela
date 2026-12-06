import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import type { ProjectStatus } from "@/lib/db/schema";

export interface ProjectCardData {
  id: number;
  slug: string;
  title: string;
  description: string;
  glmModel: string;
  glmMdVerified: boolean;
  status: ProjectStatus;
  createdAt: Date;
  authorUsername: string;
  authorAvatarUrl: string | null;
}

/**
 * Tarjeta de proyecto para la galería y el inicio.
 * Mobile-first: ocupa todo el ancho a 360px y se reparte en columnas desde md.
 */
export default function ProjectCard({
  project,
  showStatus = false,
}: {
  project: ProjectCardData;
  showStatus?: boolean;
}) {
  const fecha = new Date(project.createdAt).toLocaleDateString("es-VE", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="col-12 col-md-6 col-lg-4">
      <article className="glm-card glm-card-hover h-100 d-flex flex-column p-3">
        <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
          <span className="glm-model-chip">
            <i className="bi bi-cpu me-1" aria-hidden="true" />
            {project.glmModel}
          </span>
          {showStatus ? (
            <StatusBadge status={project.status} />
          ) : project.glmMdVerified ? (
            <span
              className="glm-verified-chip"
              title="GLM.md verificado contra el repositorio de GitHub"
            >
              <i className="bi bi-patch-check-fill me-1" aria-hidden="true" />
              GLM.md
            </span>
          ) : null}
        </div>

        <h3 className="h6 fw-semibold mb-1">
          <Link href={`/proyectos/${project.slug}`} className="glm-title-link stretched-link">
            {project.title}
          </Link>
        </h3>
        <p className="text-body-secondary small mb-3 flex-grow-1 glm-clamp-3">{project.description}</p>

        <div className="d-flex align-items-center justify-content-between gap-2 glm-card-meta">
          <span className="d-flex align-items-center gap-2 text-truncate">
            {project.authorAvatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={project.authorAvatarUrl}
                alt=""
                width={24}
                height={24}
                loading="lazy"
                className="rounded-circle glm-avatar-sm"
              />
            ) : (
              <i className="bi bi-person-circle text-body-secondary" aria-hidden="true" />
            )}
            <span className="small text-body-secondary">@{project.authorUsername}</span>
          </span>
          <span className="small text-body-secondary text-nowrap">
            <i className="bi bi-calendar3 me-1" aria-hidden="true" />
            {fecha}
          </span>
        </div>
      </article>
    </div>
  );
}
