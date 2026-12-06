"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/**
 * Formulario para que un administrador cree desafíos de la comunidad.
 */
export default function ChallengeForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/challenges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          endsAt: endsAt ? new Date(`${endsAt}T23:59:59`).toISOString() : undefined,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "No se pudo crear el desafío.");
        return;
      }
      setSuccess("Desafío creado y activo.");
      setTitle("");
      setDescription("");
      setEndsAt("");
      router.refresh();
    } catch {
      setError("Error de red al crear el desafío.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate>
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

      <div className="mb-3">
        <label htmlFor="challengeTitle" className="form-label fw-semibold">
          Título del desafío
        </label>
        <input
          id="challengeTitle"
          type="text"
          className="form-control glm-input"
          placeholder="Ej: Mejor CLI construida con GLM-4.6"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          minLength={3}
          maxLength={120}
          required
        />
      </div>

      <div className="mb-3">
        <label htmlFor="challengeDescription" className="form-label fw-semibold">
          Descripción y reglas
        </label>
        <textarea
          id="challengeDescription"
          className="form-control glm-input"
          rows={4}
          placeholder="Qué se evalúa, qué modelos se aceptan y hasta cuándo hay votos."
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          minLength={10}
          maxLength={1000}
          required
        />
      </div>

      <div className="mb-3">
        <label htmlFor="challengeEndsAt" className="form-label fw-semibold">
          Fecha de cierre (opcional)
        </label>
        <input
          id="challengeEndsAt"
          type="date"
          className="form-control glm-input"
          value={endsAt}
          onChange={(event) => setEndsAt(event.target.value)}
        />
        <div className="form-text">Si la dejas vacía, el desafío queda abierto hasta que lo desactives.</div>
      </div>

      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? (
          <>
            <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
            Creando...
          </>
        ) : (
          <>
            <i className="bi bi-plus-lg me-2" aria-hidden="true" />
            Crear desafío
          </>
        )}
      </button>
    </form>
  );
}
