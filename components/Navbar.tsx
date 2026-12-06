import Link from "next/link";
import { getSession } from "@/lib/auth";

/**
 * Barra de navegación principal. Es un Server Component que lee la sesión
 * (JWT de la cookie) para mostrar el menú de usuario o el botón de login.
 */
export default async function Navbar() {
  const session = await getSession();

  return (
    <nav className="navbar navbar-expand-lg sticky-top glm-navbar border-bottom">
      <div className="container">
        <Link href="/" className="navbar-brand d-flex align-items-center gap-2 fw-bold">
          <span className="glm-logo" aria-hidden="true">
            <i className="bi bi-cpu" />
          </span>
          <span>
            Comunidad<span className="text-primary">GLM</span>
          </span>
          <span className="glm-ve-chip">VE</span>
        </Link>

        <button
          className="navbar-toggler border-0 px-1"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNav"
          aria-controls="mainNav"
          aria-expanded="false"
          aria-label="Abrir menú de navegación"
        >
          <i className="bi bi-list glm-toggler-icon" aria-hidden="true" />
        </button>

        <div className="collapse navbar-collapse" id="mainNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 gap-lg-1 pt-3 pt-lg-0">
            <li className="nav-item">
              <Link className="nav-link" href="/">
                <i className="bi bi-house-door me-1" aria-hidden="true" />
                Inicio
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" href="/proyectos">
                <i className="bi bi-grid-3x3-gap me-1" aria-hidden="true" />
                Proyectos
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" href="/#desafios">
                <i className="bi bi-trophy me-1" aria-hidden="true" />
                Desafíos
              </Link>
            </li>
            {session?.isAdmin ? (
              <li className="nav-item">
                <Link className="nav-link glm-admin-link" href="/admin">
                  <i className="bi bi-shield-lock me-1" aria-hidden="true" />
                  Admin
                </Link>
              </li>
            ) : null}
          </ul>

          <div className="d-flex pb-3 pb-lg-0">
            {session ? (
              <div className="dropdown">
                <button
                  type="button"
                  className="btn btn-link dropdown-toggle p-0 text-decoration-none d-flex align-items-center gap-2"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  {session.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={session.avatarUrl}
                      alt={`Avatar de ${session.username}`}
                      width={32}
                      height={32}
                      className="glm-avatar rounded-circle"
                    />
                  ) : (
                    <i className="bi bi-person-circle fs-4" aria-hidden="true" />
                  )}
                  <span className="d-none d-sm-inline text-body fw-semibold">{session.username}</span>
                </button>
                <ul className="dropdown-menu dropdown-menu-end glm-dropdown shadow">
                  <li>
                    <Link className="dropdown-item d-flex align-items-center gap-2" href="/dashboard">
                      <i className="bi bi-speedometer2" aria-hidden="true" />
                      Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item d-flex align-items-center gap-2" href="/proyectos">
                      <i className="bi bi-grid-3x3-gap" aria-hidden="true" />
                      Explorar proyectos
                    </Link>
                  </li>
                  <li>
                    <hr className="dropdown-divider" />
                  </li>
                  <li>
                    <a className="dropdown-item d-flex align-items-center gap-2" href="/api/auth/logout">
                      <i className="bi bi-box-arrow-right" aria-hidden="true" />
                      Cerrar sesión
                    </a>
                  </li>
                </ul>
              </div>
            ) : (
              <a className="btn btn-primary glm-btn-github" href="/api/auth/github">
                <i className="bi bi-github me-2" aria-hidden="true" />
                Iniciar sesión
              </a>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
