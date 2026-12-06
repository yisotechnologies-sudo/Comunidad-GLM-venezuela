import Link from "next/link";
import ProjectCard, { type ProjectCardData } from "@/components/ProjectCard";

export const dynamic = "force-dynamic";

const HERO_GLM_MD = `# GLM.md

## ¿Qué es?
RutaVE planifica viajes por carretera
dentro de Venezuela con IA.

## Modelo GLM utilizado
GLM-4.6 vía API de Z.ai

## Cómo correr
npm install && npm run dev`;

export default async function HomePage() {
  // --- MOCK DATA PARA VER EL DISEÑO EN LOCAL ---
  const session = null;
  
  const mockStats = {
    proyectosAprobados: 12,
    builders: 45,
    votosEmitidos: 230,
    desafiosActivos: 2,
  };

  // Datos para el carrusel
  const destacados = [
    {
      id: 10,
      slug: "sistema-inventario",
      title: "Sistema de Inventario Inteligente",
      description: "Gestión de stock para pequeños comercios usando visión artificial con GLM-4.5V y predicción de demanda.",
      glmModel: "GLM-4.5V",
      author: "carlos_dev",
    },
    {
      id: 11,
      slug: "asistente-legal",
      title: "Asistente Legal Venezolano",
      description: "Chatbot especializado en leyes venezolanas, entrenado con documentos públicos y GLM-4.6.",
      glmModel: "GLM-4.6",
      author: "abogada_tech",
    },
    {
      id: 12,
      slug: "traductor-mixteco",
      title: "Traductor de Idiomas Originarios",
      description: "Preservando la cultura, una herramienta para traducir español a idiomas indígenas de Venezuela.",
      glmModel: "GLM-4.7-Flash",
      author: "lengua_ai",
    }
  ];

  // Datos para Top Contribuidores
  const contribuidores = [
    { id: 1, username: "isadewlite", role: "Top Builder", projects: 8, avatar: "https://avatars.githubusercontent.com/u/9919?v=4" },
    { id: 2, username: "maria_dev", role: "Backend Master", projects: 6, avatar: "https://avatars.githubusercontent.com/u/9919?v=4" },
    { id: 3, username: "carlos_dev", role: "Fullstack", projects: 5, avatar: "https://avatars.githubusercontent.com/u/9919?v=4" },
    { id: 4, username: "juan_dev", role: "Data Scientist", projects: 4, avatar: "https://avatars.githubusercontent.com/u/9919?v=4" },
  ];

  const ultimos: ProjectCardData[] = [
    {
      id: 1,
      slug: "analizador-glm",
      title: "Analizador de Datos con GLM",
      description: "Herramienta para procesar archivos CSV usando el modelo GLM-4.7-Flash de forma local y rápida.",
      glmModel: "GLM-4.7-Flash",
      glmMdVerified: 1,
      status: "approved",
      createdAt: new Date().toISOString(),
      authorUsername: "isadewlite",
      authorAvatarUrl: "https://avatars.githubusercontent.com/u/9919?v=4",
    },
    {
      id: 2,
      slug: "chatbot-venezuela",
      title: "Chatbot de Soporte para PYMES",
      description: "Asistente virtual para atención al cliente en español, construido con GLM-5.2 y Next.js.",
      glmModel: "GLM-5.2",
      glmMdVerified: 0,
      status: "approved",
      createdAt: new Date().toISOString(),
      authorUsername: "dev_venezolano",
      authorAvatarUrl: "https://avatars.githubusercontent.com/u/9919?v=4",
    },
    {
      id: 3,
      slug: "generador-historias",
      title: "Generador de Historias",
      description: "App web que genera cuentos infantiles personalizados usando la API de Z.ai.",
      glmModel: "GLM-4.6",
      glmMdVerified: 1,
      status: "approved",
      createdAt: new Date().toISOString(),
      authorUsername: "maria_dev",
      authorAvatarUrl: "https://avatars.githubusercontent.com/u/9919?v=4",
    }
  ];

  const desafios = [
    {
      id: 1,
      title: "Reto 1: Clon de Twitter",
      description: "Construye un clon básico de Twitter usando solo GLM para generar el código base.",
      endsAt: new Date(Date.now() + 86400000 * 5).toISOString(),
    }
  ];
  // ---------------------------------------------

  return (
    <>
      {/* ------------------------------ Hero ------------------------------ */}
      <section className="glm-hero">
        <div className="row align-items-center g-4 g-lg-5">
          <div className="col-12 col-lg-7">
            <span className="glm-model-chip mb-3">
              <i className="bi bi-stars me-1" aria-hidden="true" />
              Comunidad de builders venezolanos
            </span>
            <h1 className="glm-hero-title mb-3">
              Construye con <span className="glm-gradient-text">GLM</span>.
              <br />
              Publica. Inspira.
            </h1>
            <p className="lead text-body-secondary mb-4">
              Comunidad GLM Venezuela reúne a los desarrolladores que crean proyectos reales con los
              modelos GLM. El pasaporte de entrada: un archivo <strong>GLM.md</strong> bien hecho en tu
              repositorio de GitHub.
            </p>
            <div className="d-flex flex-wrap gap-2">
              {session ? (
                <>
                  <Link href="/dashboard" className="btn btn-primary glm-btn-lg">
                    <i className="bi bi-cloud-arrow-up me-2" aria-hidden="true" />
                    Publicar mi proyecto
                  </Link>
                  <Link href="/proyectos" className="btn btn-outline-light glm-btn-lg">
                    <i className="bi bi-grid-3x3-gap me-2" aria-hidden="true" />
                    Explorar proyectos
                  </Link>
                </>
              ) : (
                <>
                  <a href="/api/auth/github" className="btn btn-primary glm-btn-lg">
                    <i className="bi bi-github me-2" aria-hidden="true" />
                    Únete con GitHub
                  </a>
                  <Link href="/proyectos" className="btn btn-outline-light glm-btn-lg">
                    <i className="bi bi-grid-3x3-gap me-2" aria-hidden="true" />
                    Explorar proyectos
                  </Link>
                </>
              )}
            </div>
          </div>
          <div className="col-12 col-lg-5">
            <div className="glm-card p-3 p-md-4">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="small text-body-secondary">
                  <i className="bi bi-file-earmark-code me-1" aria-hidden="true" />
                  GLM.md
                </span>
                <span className="glm-verified-chip">
                  <i className="bi bi-patch-check-fill me-1" aria-hidden="true" />
                  Verificado
                </span>
              </div>
              <pre className="glm-hero-code">
                <code>{HERO_GLM_MD}</code>
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------ Stats ------------------------------ */}
      <section className="row g-3 g-md-4 mt-1">
        <div className="col-6 col-lg-3">
          <div className="glm-stat h-100">
            <span className="glm-stat-icon" aria-hidden="true">
              <i className="bi bi-box-seam" />
            </span>
            <span>
              <span className="glm-stat-value d-block">{mockStats.proyectosAprobados}</span>
              <span className="glm-stat-label">Proyectos aprobados</span>
            </span>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="glm-stat h-100">
            <span className="glm-stat-icon" aria-hidden="true">
              <i className="bi bi-people" />
            </span>
            <span>
              <span className="glm-stat-value d-block">{mockStats.builders}</span>
              <span className="glm-stat-label">Builders activos</span>
            </span>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="glm-stat h-100">
            <span className="glm-stat-icon" aria-hidden="true">
              <i className="bi bi-hand-thumbs-up" />
            </span>
            <span>
              <span className="glm-stat-value d-block">{mockStats.votosEmitidos}</span>
              <span className="glm-stat-label">Votos en desafíos</span>
            </span>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="glm-stat h-100">
            <span className="glm-stat-icon" aria-hidden="true">
              <i className="bi bi-trophy" />
            </span>
            <span>
              <span className="glm-stat-value d-block">{mockStats.desafiosActivos}</span>
              <span className="glm-stat-label">Desafíos activos</span>
            </span>
          </div>
        </div>
      </section>

      {/* -------------------- CARRUSEL DE DESTACADOS ---------------------- */}
      <section className="glm-section">
        <div className="d-flex justify-content-between align-items-end mb-4 gap-3">
          <h2 className="glm-section-title h3 mb-0">
            <i className="bi bi-star-fill text-warning me-2" aria-hidden="true" />
            Proyectos Destacados
          </h2>
        </div>
        
        <div id="carouselDestacados" className="carousel slide glm-carousel" data-bs-ride="carousel">
          <div className="carousel-indicators">
            {destacados.map((_, index) => (
              <button 
                key={index} 
                type="button" 
                data-bs-target="#carouselDestacados" 
                data-bs-slide-to={index} 
                className={index === 0 ? "active" : ""} 
                aria-current={index === 0 ? "true" : "false"} 
                aria-label={`Slide ${index + 1}`}
              ></button>
            ))}
          </div>
          
          <div className="carousel-inner">
            {destacados.map((proj, index) => (
              <div key={proj.id} className={`carousel-item ${index === 0 ? "active" : ""}`}>
                <div className="position-relative">
                  <div className="glm-featured-badge">
                    <i className="bi bi-trophy-fill"></i> Top {index + 1}
                  </div>
                  <div className="row align-items-center g-4">
                    <div className="col-12 col-md-8">
                      <span className="glm-model-chip mb-2">{proj.glmModel}</span>
                      <h3 className="display-6 fw-bold mb-3 text-white">{proj.title}</h3>
                      <p className="lead text-body-secondary mb-4">{proj.description}</p>
                      <div className="d-flex align-items-center gap-3">
                        <Link href={`/proyectos/${proj.slug}`} className="btn btn-primary">
                          Ver Proyecto
                        </Link>
                        <span className="text-muted small">
                          Por <strong>@{proj.author}</strong>
                        </span>
                      </div>
                    </div>
                    <div className="col-12 col-md-4 d-none d-md-block text-center">
                       <div className="glm-stat-icon mx-auto" style={{width: '120px', height: '120px', fontSize: '4rem'}}>
                         <i className="bi bi-code-square"></i>
                       </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <button className="carousel-control-prev" type="button" data-bs-target="#carouselDestacados" data-bs-slide="prev">
            <i className="bi bi-chevron-left fs-4" aria-hidden="true"></i>
            <span className="visually-hidden">Anterior</span>
          </button>
          <button className="carousel-control-next" type="button" data-bs-target="#carouselDestacados" data-bs-slide="next">
            <i className="bi bi-chevron-right fs-4" aria-hidden="true"></i>
            <span className="visually-hidden">Siguiente</span>
          </button>
        </div>
      </section>

      {/* ------------------------ ¿Qué es GLM.md? -------------------------- */}
      <section id="glm-md" className="glm-section">
        <div className="row g-4 align-items-center">
          <div className="col-12 col-lg-6">
            <h2 className="glm-section-title h3 mb-3">¿Qué es GLM.md y por qué lo validamos?</h2>
            <p className="text-body-secondary mb-3">
              <strong>GLM.md</strong> es el documento raíz de tu repositorio: explica qué hace el
              proyecto, qué modelo GLM usaste, cómo correrlo y qué aprendiste en el camino. Es nuestra
              forma de comprobar que el proyecto fue construido de verdad con GLM y no es solo otro repo
              en la galería.
            </p>
            <ul className="list-unstyled glm-check-list mb-0">
              <li>
                <i className="bi bi-check2-circle" aria-hidden="true" />
                <span>Describe el problema que resuelve y para quién está pensado.</span>
              </li>
              <li>
                <i className="bi bi-check2-circle" aria-hidden="true" />
                <span>Declara el modelo GLM utilizado (GLM-4.6, GLM-4.5-Air, GLM-4.5V...).</span>
              </li>
              <li>
                <i className="bi bi-check2-circle" aria-hidden="true" />
                <span>Incluye instrucciones claras de instalación y ejecución.</span>
              </li>
              <li>
                <i className="bi bi-check2-circle" aria-hidden="true" />
                <span>Comparte los prompts clave y las lecciones aprendidas.</span>
              </li>
            </ul>
          </div>
          <div className="col-12 col-lg-6">
            <div className="glm-card p-4">
              <h3 className="h6 fw-semibold mb-3">
                <i className="bi bi-shield-check me-2 text-primary" aria-hidden="true" />
                Así validamos tu GLM.md
              </h3>
              <ol className="small text-body-secondary ps-3 mb-0">
                <li className="mb-2">Al publicar, consultamos la API de GitHub con un token del servidor.</li>
                <li className="mb-2">Confirmamos que el repositorio existe y es público.</li>
                <li className="mb-2">Buscamos GLM.md en la raíz del repositorio.</li>
                <li className="mb-2">
                  Comparamos el contenido con el que enviaste; si coincide, tu proyecto queda marcado
                  como <strong>verificado</strong> y ganas la insignia.
                </li>
                <li>El equipo de moderación revisa y aprueba para que aparezcas en la galería pública.</li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* ----------------------- TOP CONTRIBUIDORES ----------------------- */}
      <section className="glm-section">
        <div className="text-center mb-5">
          <h2 className="glm-section-title h3 mb-2">Top Builders del Mes</h2>
          <p className="text-body-secondary">Los desarrolladores que están construyendo el futuro con GLM.</p>
        </div>
        <div className="row g-3 g-md-4 justify-content-center">
          {contribuidores.map((user, index) => (
            <div key={user.id} className="col-6 col-md-4 col-lg-3">
              <div className={`glm-contributor-card h-100 ${index === 0 ? 'top-1' : ''}`}>
                {index === 0 && (
                  <div className="position-absolute top-0 start-50 translate-middle-x mt-2">
                    <i className="bi bi-crown-fill text-warning fs-4" style={{filter: 'drop-shadow(0 0 10px rgba(245, 158, 11, 0.6))'}}></i>
                  </div>
                )}
                <img src={user.avatar} alt={user.username} className="glm-contributor-avatar mt-2" />
                <h3 className="glm-contributor-name">@{user.username}</h3>
                <p className="glm-contributor-role">{user.role}</p>
                <span className="badge badge-glm px-3 py-2 rounded-pill">
                  {user.projects} Proyectos
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------ Últimos proyectos ------------------------ */}
      <section className="glm-section">
        <div className="d-flex justify-content-between align-items-end mb-4 gap-3">
          <h2 className="glm-section-title h3 mb-0">Últimos proyectos</h2>
          <Link href="/proyectos" className="glm-inline-link small text-nowrap">
            Ver todos <i className="bi bi-arrow-right" aria-hidden="true" />
          </Link>
        </div>
        <div className="row g-3 g-md-4">
          {ultimos.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>

      {/* --------------------------- Desafíos ------------------------------ */}
      <section id="desafios" className="glm-section">
        <div className="d-flex justify-content-between align-items-end mb-4 gap-3">
          <h2 className="glm-section-title h3 mb-0">Desafíos activos</h2>
        </div>
        <div className="row g-3 g-md-4">
          {desafios.map((challenge) => {
            const cierre = challenge.endsAt
              ? new Date(challenge.endsAt).toLocaleDateString("es-VE", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })
              : null;
            return (
              <div key={challenge.id} className="col-12 col-md-6 col-lg-4">
                <article className="glm-card glm-card-hover h-100 p-3 p-md-4">
                  <div className="d-flex align-items-center gap-2 mb-2">
                    <i className="bi bi-trophy text-warning" aria-hidden="true" />
                    <h3 className="h6 fw-semibold mb-0">{challenge.title}</h3>
                  </div>
                  <p className="small text-body-secondary flex-grow-1">{challenge.description}</p>
                  <div className="small text-body-secondary">
                    <i className="bi bi-calendar-event me-1" aria-hidden="true" />
                    {cierre ? `Cierra el ${cierre}` : "Abierto por tiempo indefinido"}
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </section>

      {/* ----------------------------- CTA final --------------------------- */}
      <section className="glm-section pb-2">
        <div className="glm-card p-4 p-lg-5 text-center">
          <h2 className="glm-section-title h3 mb-2">
            Tu proyecto merece estar <span className="glm-gradient-text">aquí</span>
          </h2>
          <p className="text-body-secondary mb-4 mx-auto" style={{ maxWidth: 560 }}>
            Sube tu repo con su GLM.md, súmete a los desafíos y gana insignias frente a la comunidad de
            developers venezolanos.
          </p>
          <a href="/api/auth/github" className="btn btn-primary glm-btn-lg">
            <i className="bi bi-github me-2" aria-hidden="true" />
            Empezar ahora
          </a>
        </div>
      </section>
    </>
  );
}