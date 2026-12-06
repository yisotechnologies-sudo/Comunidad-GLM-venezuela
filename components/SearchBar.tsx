"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/**
 * Búsqueda y filtro de la galería: envía q (texto) y modelo (modelo GLM)
 * como query params de /proyectos.
 */
export default function SearchBar({ models, q, model }: { models: string[]; q: string; model: string }) {
  const router = useRouter();
  const [query, setQuery] = useState(q);
  const [modelo, setModelo] = useState(model);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (modelo) params.set("modelo", modelo);
    const qs = params.toString();
    router.push(qs ? `/proyectos?${qs}` : "/proyectos");
  }

  return (
    <form className="row g-2 align-items-center mb-4" onSubmit={submit} role="search">
      <div className="col-12 col-md">
        <div className="input-group">
          <span className="input-group-text glm-input-text" aria-hidden="true">
            <i className="bi bi-search" />
          </span>
          <input
            type="search"
            className="form-control glm-input"
            placeholder="Buscar proyectos por título o descripción..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Buscar proyectos"
          />
        </div>
      </div>
      <div className="col-8 col-md-4 col-lg-3">
        <select
          className="form-select glm-input"
          value={modelo}
          onChange={(event) => setModelo(event.target.value)}
          aria-label="Filtrar por modelo GLM"
        >
          <option value="">Todos los modelos</option>
          {models.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>
      <div className="col-4 col-md-auto">
        <button type="submit" className="btn btn-primary w-100">
          <i className="bi bi-funnel me-1" aria-hidden="true" />
          <span className="d-md-none">Filtrar</span>
          <span className="d-none d-md-inline">Filtrar</span>
        </button>
      </div>
    </form>
  );
}
