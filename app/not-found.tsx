import Link from "next/link";

export default function NotFound() {
  return (
    <div className="text-center py-5">
      <div className="display-3 fw-bold glm-gradient-text mb-2">404</div>
      <h1 className="h4 mb-2">Página no encontrada</h1>
      <p className="text-body-secondary mb-4">
        El proyecto que buscas no existe, fue retirado o aún no es público.
      </p>
      <div className="d-flex justify-content-center gap-2">
        <Link href="/proyectos" className="btn btn-primary">
          <i className="bi bi-grid-3x3-gap me-2" aria-hidden="true" />
          Explorar proyectos
        </Link>
        <Link href="/" className="btn btn-outline-light">
          <i className="bi bi-house-door me-2" aria-hidden="true" />
          Inicio
        </Link>
      </div>
    </div>
  );
}
