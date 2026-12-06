"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ProjectStatus } from "@/lib/db/schema";

export interface AdminProjectRow {
  id: number;
  slug: string;
  title: string;
  description: string;
  repoUrl: string;
  glmModel: string;
  glmMdVerified: boolean;
  status: ProjectStatus;
  fecha: string;
  authorUsername: string;
  glmMdContent: string;
}

/**
 * Panel de moderación: lista todos los proyectos (pendientes primero) con
 * vista previa del GLM.md y botones de aprobar/rechazar.
 */
export default function AdminModeration({ projects }: { projects: AdminProjectRow[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function moderate(id: number, action: "approve" | "reject") {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/projects/${id}/moderate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "No se pudo actualizar el proyecto.");
        return;
      }
      router.refresh();
    } catch {
      setError("Error de red al moderar el proyecto.");
    } finally {
      setBusyId(null);
    }
  }

  if (projects.length === 0) {
    return (
      <div className="text-center text-body-secondary py-5">
        <i className="bi bi-inbox fs-2 d-block mb-2" aria-hidden="true" />
        No hay proyectos para moderar todavía.
      </div>
    );
  }

  return (
    <div className="d-flex flex-column gap-3">
      {error ? (
        <div className="alert alert-danger d-flex align-items-center gap-2 mb-0" role="alert">
          <i className="bi bi-exclamation-triangle-fill" aria-hidden="true" />
          {error}
        </div>
      ) : null}

      {projects.map((project) => {
        const busy = busyId === project.id;
        return (
          <article key={project.id} className="glm-card p-3">
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
              <div>
                <div className="d-flex flex-wrap align-items-center gap-2">
                  <span className="glm-model-chip">
                    <i className="bi bi-cpu me-1" aria-hidden="true" />
                    {project.glmModel}
                  </span>
                  {project.glmMdVerified ? (
                    <span className="glm-verified-chip">
                      <i className="bi bi-patch-check-fill me-1" aria-hidden="true" />
                      GLM.md verificado
                    </span>
                  ) : (
                    <span className="glm-unverified-chip">
                      <i className="bi bi-patch-exclamation me-1" aria-hidden="true" />
                      Sin coincidencia
                    </span>
                  )}
                </div>
                <h3 className="h6 fw-semibold mt-2 mb-1">{project.title}</h3>
                <p className="small text-body-secondary mb-2">{project.description}</p>
                <div className="small text-body-secondary d-flex flex-wrap gap-3">
                  <span>
                    <i className="bi bi-person me-1" aria-hidden="true" />@{project.authorUsername}
                  </span>
                  <span>
                    <i className="bi bi-calendar3 me-1" aria-hidden="true" />
                    {project.fecha}
                  </span>
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glm-inline-link"
                  >
                    <i className="bi bi-github me-1" aria-hidden="true" />
                    {project.repoUrl.replace("https://github.com/", "")}
                  </a>
                </div>
              </div>
              <div className="d-flex flex-column align-items-end gap-2">
                {project.status === "pending" ? (
                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      className="btn btn-success btn-sm"
                      onClick={() => moderate(project.id, "approve")}
                      disabled={busy}
                    >
                      <i className="bi bi-check-lg me-1" aria-hidden="true" />
                      Aprobar
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => moderate(project.id, "reject")}
                      disabled={busy}
                    >
                      <i className="bi bi-x-lg me-1" aria-hidden="true" />
                      Rechazar
                    </button>
                  </div>
                ) : (
                  <div className="d-flex flex-column align-items-end gap-2">
                    <span className="glm-status glm-status-approved">Decidido</span>
                    <button
                      type="button"
                      className="btn btn-outline-light btn-sm"
                      onClick={() => moderate(project.id, project.status === "approved" ? "reject" : "approve")}
                      disabled={busy}
                      title={
                        project.status === "approved"
                          ? "Cambiar decisión a rechazado"
                          : "Cambiar decisión a aprobado"
                      }
                    >
                      <i className="bi bi-arrow-repeat me-1" aria-hidden="true" />
                      {project.status === "approved" ? "Rechazar" : "Aprobar"}
                    </button>
                  </div>
                )}
              </div>
            </div>

            <details className="glm-md-details">
              <summary>
                <i className="bi bi-file-earmark-code me-1" aria-hidden="true" />
                Ver GLM.md enviado ({project.glmMdContent.length} caracteres)
              </summary>
              <pre className="glm-md-raw mt-2">{project.glmMdContent}</pre>
            </details>
          </article>
        );
      })}
    </div>
  );
}
