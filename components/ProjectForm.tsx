"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const MODELOS_GLM = [
  "GLM-4.6",
  "GLM-4.5",
  "GLM-4.5-Air",
  "GLM-4.5-Flash",
  "GLM-4.5V",
  "GLM-4-32B",
  "GLM-Z1",
];

interface ProjectFormState {
  title: string;
  description: string;
  repoUrl: string;
  glmModel: string;
  glmMdContent: string;
}

const EMPTY_FORM: ProjectFormState = {
  title: "",
  description: "",
  repoUrl: "",
  glmModel: "GLM-4.6",
  glmMdContent: "",
};

/**
 * Formulario de publicación de proyectos. Envía POST /api/projects, que
 * valida el repo y el GLM.md contra la API de GitHub antes de guardar.
 */
export default function ProjectForm() {
  const router = useRouter();
  const [form, setForm] = useState<ProjectFormState>(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);

  function update<K extends keyof ProjectFormState>(field: K, value: ProjectFormState[K]) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { error?: string; message?: string; verified?: boolean };
      if (!res.ok) {
        setError(data.error ?? "No se pudo publicar el proyecto.");
        return;
      }
      setSuccess(data.message ?? "Proyecto publicado.");
      setVerified(data.verified === true);
      setForm(EMPTY_FORM);
      router.refresh();
    } catch {
      setError("Error de red. Revisa tu conexión e intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      {error ? (
        <div className="alert alert-danger d-flex align-items-start gap-2" role="alert">
          <i className="bi bi-exclamation-triangle-fill mt-1" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      {success ? (
        <div className="alert alert-success d-flex align-items-start gap-2" role="alert">
          <i className="bi bi-check-circle-fill mt-1" aria-hidden="true" />
          <span>
            {success}
            {verified ? (
              <span className="d-block mt-1">
                <span className="glm-verified-chip">
                  <i className="bi bi-patch-check-fill me-1" aria-hidden="true" />
                  GLM.md verificado contra el repositorio
                </span>
              </span>
            ) : null}
          </span>
        </div>
      ) : null}

      <div className="mb-3">
        <label htmlFor="projectTitle" className="form-label fw-semibold">
          Título del proyecto
        </label>
        <input
          id="projectTitle"
          type="text"
          className="form-control glm-input"
          placeholder="Ej: RutaVE, planificador de viajes por Venezuela"
          value={form.title}
          onChange={(event) => update("title", event.target.value)}
          minLength={3}
          maxLength={120}
          required
        />
      </div>

      <div className="mb-3">
        <label htmlFor="projectDescription" className="form-label fw-semibold">
          Descripción corta
        </label>
        <textarea
          id="projectDescription"
          className="form-control glm-input"
          rows={3}
          placeholder="Qué hace tu proyecto y por qué es útil, en máximo 500 caracteres."
          value={form.description}
          onChange={(event) => update("description", event.target.value)}
          minLength={10}
          maxLength={500}
          required
        />
        <div className="form-text">{form.description.length}/500 caracteres</div>
      </div>

      <div className="row g-3 mb-3">
        <div className="col-12 col-md-7">
          <label htmlFor="projectRepo" className="form-label fw-semibold">
            Repositorio de GitHub
          </label>
          <input
            id="projectRepo"
            type="url"
            className="form-control glm-input"
            placeholder="https://github.com/usuario/repo"
            value={form.repoUrl}
            onChange={(event) => update("repoUrl", event.target.value)}
            required
          />
          <div className="form-text">Debe ser público y contener un archivo GLM.md en la raíz.</div>
        </div>
        <div className="col-12 col-md-5">
          <label htmlFor="projectModel" className="form-label fw-semibold">
            Modelo GLM usado
          </label>
          <select
            id="projectModel"
            className="form-select glm-input"
            value={form.glmModel}
            onChange={(event) => update("glmModel", event.target.value)}
          >
            {MODELOS_GLM.map((model) => (
              <option key={model} value={model}>
                {model}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mb-4">
        <label htmlFor="projectGlmMd" className="form-label fw-semibold">
          Contenido de tu GLM.md
        </label>
        <textarea
          id="projectGlmMd"
          className="form-control glm-input glm-textarea-md"
          rows={12}
          placeholder={"# GLM.md\n\n## ¿Qué es?\n...\n\n## Modelo GLM utilizado\n..."}
          value={form.glmMdContent}
          onChange={(event) => update("glmMdContent", event.target.value)}
          required
        />
        <div className="form-text d-flex align-items-start gap-1">
          <i className="bi bi-info-circle mt-1 flex-shrink-0" aria-hidden="true" />
          <span>
            Copia el contenido EXACTO del GLM.md de tu repositorio: lo comparamos carácter por carácter
            (ignorando saltos de línea Windows/Mac). Si coincide, obtienes la insignia GLM.md verificado.
          </span>
        </div>
      </div>

      <button type="submit" className="btn btn-primary glm-btn-lg" disabled={loading}>
        {loading ? (
          <>
            <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
            Verificando con GitHub...
          </>
        ) : (
          <>
            <i className="bi bi-cloud-arrow-up me-2" aria-hidden="true" />
            Publicar proyecto
          </>
        )}
      </button>
    </form>
  );
}
