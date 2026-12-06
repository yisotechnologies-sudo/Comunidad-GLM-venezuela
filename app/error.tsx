"use client";

export default function AppErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="container py-5 text-center">
      <div className="glm-card p-4 p-md-5 mx-auto" style={{ maxWidth: 560 }}>
        <i className="bi bi-exclamation-triangle text-warning display-5" aria-hidden="true" />
        <h1 className="h4 mt-3 mb-2">Algo salió mal</h1>
        <p className="text-body-secondary">
          No pudimos procesar tu solicitud. Verifica que la base de datos D1 tenga las migraciones
          aplicadas (ver README) y vuelve a intentarlo.
        </p>
        <div className="d-flex justify-content-center gap-2">
          <button type="button" className="btn btn-primary" onClick={reset}>
            <i className="bi bi-arrow-clockwise me-2" aria-hidden="true" />
            Reintentar
          </button>
          <a className="btn btn-outline-light" href="/">
            <i className="bi bi-house-door me-2" aria-hidden="true" />
            Ir al inicio
          </a>
        </div>
      </div>
    </div>
  );
}
