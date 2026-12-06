"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/**
 * Permite al dueño de un proyecto aprobado inscribirlo en un desafío activo
 * en el que aún no participa.
 */
export default function ChallengeSubmit({
  projectId,
  challenges,
}: {
  projectId: number;
  challenges: { id: number; title: string }[];
}) {
  const router = useRouter();
  const [challengeId, setChallengeId] = useState(challenges[0]?.id ?? 0);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (challenges.length === 0) {
    return (
      <div className="glm-card p-3 small text-body-secondary d-flex align-items-center gap-2">
        <i className="bi bi-trophy" aria-hidden="true" />
        No hay desafíos activos disponibles para inscribir este proyecto.
      </div>
    );
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!challengeId) return;
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, challengeId, notes: notes || undefined }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setError(data.error ?? "No se pudo inscribir el proyecto.");
        return;
      }
      setSuccess(data.message ?? "Proyecto inscrito en el desafío.");
      setNotes("");
      router.refresh();
    } catch {
      setError("Error de red al inscribir el proyecto.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="glm-card p-3 p-md-4" onSubmit={onSubmit} noValidate>
      <div className="d-flex align-items-center gap-2 mb-3">
        <i className="bi bi-trophy text-primary" aria-hidden="true" />
        <h2 className="h6 fw-semibold mb-0">Inscribir este proyecto en un desafío</h2>
      </div>

      {error ? (
        <div className="alert alert-danger d-flex align-items-center gap-2 py-2" role="alert">
          <i className="bi bi-exclamation-triangle-fill" aria-hidden="true" />
          {error}
        </div>
      ) : null}
      {success ? (
        <div className="alert alert-success d-flex align-items-center gap-2 py-2" role="alert">
          <i className="bi bi-check-circle-fill" aria-hidden="true" />
          {success}
        </div>
      ) : null}

      <div className="row g-2 align-items-start">
        <div className="col-12 col-md-5">
          <label className="form-label small fw-semibold" htmlFor="challengeSelect">
            Desafío
          </label>
          <select
            id="challengeSelect"
            className="form-select glm-input"
            value={challengeId}
            onChange={(event) => setChallengeId(Number(event.target.value))}
          >
            {challenges.map((challenge) => (
              <option key={challenge.id} value={challenge.id}>
                {challenge.title}
              </option>
            ))}
          </select>
        </div>
        <div className="col-12 col-md">
          <label className="form-label small fw-semibold" htmlFor="challengeNotes">
            Notas (opcional)
          </label>
          <input
            id="challengeNotes"
            type="text"
            className="form-control glm-input"
            placeholder="Ej: reenvío con mejoras de UI"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            maxLength={300}
          />
        </div>
        <div className="col-12 col-md-auto d-flex align-items-end">
          <button type="submit" className="btn btn-outline-light" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                Inscribiendo...
              </>
            ) : (
              <>
                <i className="bi bi-send me-2" aria-hidden="true" />
                Inscribir
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
