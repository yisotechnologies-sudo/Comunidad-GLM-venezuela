import type { Metadata } from "next";
import Link from "next/link";
import SanitizedMarkdown from "@/components/SanitizedMarkdown";
import StatusBadge from "@/components/StatusBadge";
import VoteButton from "@/components/VoteButton";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: "Proyecto de prueba", description: "Detalle del proyecto" };
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  
  // --- MOCK DATA PARA VER EL DISEÑO EN LOCAL ---
  const session = null; // Puedes cambiarlo a { id: 1, username: 'isadewlite' } para ver el estado logueado
  
  const project = {
    id: 1,
    slug: slug,
    title: "Analizador de Datos con GLM",
    description: "Herramienta para procesar archivos CSV usando el modelo GLM-4.7-Flash. Incluye una interfaz web para subir los archivos y descargar los resultados en formato JSON.",
    glmModel: "GLM-4.7-Flash",
    status: "approved", // "approved" | "pending" | "rejected"
    glmMdVerified: 1,
    repoUrl: "https://github.com/isadewlite/analizador-glm",
    createdAt: new Date().toISOString(),
    glmMdContent: `# GLM.md

## ¿Qué construí?
Un analizador de archivos CSV que utiliza el modelo **GLM-4.7-Flash** para procesar y limpiar datos automáticamente.

## Prompt principal que usé
\`\`\`text
Actúa como un experto en ciencia de datos. Escribe un script en Python que lea un CSV, elimine filas duplicadas y use la API de GLM para rellenar valores faltantes basándose en el contexto de la columna.
\`\`\`

## Qué generó GLM tal cual
El código base para leer el CSV con Pandas y la estructura de la llamada a la API, incluyendo el manejo de errores y los reintentos.

## Qué modifiqué a mano y por qué
Tuve que modificar la función de \`limpieza\` porque el CSV tenía formatos de fecha inconsistentes (algunos en DD/MM/YYYY y otros en YYYY-MM-DD). GLM generó una lógica de conversión muy estricta que fallaba en la mitad de los casos, así que agregué una librería externa para el parseo de fechas.

## Qué aprendí
Aprendí a estructurar mejor los prompts para que GLM no alucine con los tipos de datos. Es mejor darle un ejemplo del CSV en el prompt.`,
  };

  const author = {
    id: 1,
    username: "isadewlite",
    avatarUrl: "https://avatars.githubusercontent.com/u/9919?v=4",
  };

  const canModerate = false;
  const isOwner = false;
  
  const submissionRows = [
    {
      id: 1,
      challengeId: 1,
      challengeTitle: "Reto 1: Procesamiento de Datos",
      createdAt: new Date().toISOString(),
      voteCount: 24,
    }
  ];
  
  const votedIds = new Set();
  const availableChallenges: any[] = [];
  // ---------------------------------------------

  const fecha = new Date(project.createdAt).toLocaleDateString("es-VE", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <>
      <nav aria-label="Ruta de navegación" className="mb-3">
        <ol className="breadcrumb glm-breadcrumb mb-0">
          <li className="breadcrumb-item">
            <Link href="/">Inicio</Link>
          </li>
          <li className="breadcrumb-item">
            <Link href="/proyectos">Proyectos</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {project.title}
          </li>
        </ol>
      </nav>

      <header className="glm-card p-3 p-md-5 mb-4">
        <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
          <span className="glm-model-chip">
            <i className="bi bi-cpu me-1" aria-hidden="true" />
            {project.glmModel}
          </span>
          <StatusBadge status={project.status as any} />
          {project.glmMdVerified ? (
            <span className="glm-verified-chip">
              <i className="bi bi-patch-check-fill me-1" aria-hidden="true" />
              GLM.md verificado
            </span>
          ) : (
            <span className="glm-unverified-chip">
              <i className="bi bi-patch-exclamation me-1" aria-hidden="true" />
              GLM.md sin coincidencia
            </span>
          )}
        </div>

        <h1 className="glm-section-title h2 mb-2">{project.title}</h1>
        <p className="lead text-body-secondary mb-4">{project.description}</p>

        <div className="d-flex flex-wrap align-items-center gap-3">
          <span className="d-flex align-items-center gap-2">
            {author.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={author.avatarUrl}
                alt={`Avatar de ${author.username}`}
                width={36}
                height={36}
                loading="lazy"
                className="rounded-circle glm-avatar"
              />
            ) : (
              <i className="bi bi-person-circle fs-3" aria-hidden="true" />
            )}
            <span className="fw-semibold">@{author.username}</span>
          </span>
          <span className="small text-body-secondary">
            <i className="bi bi-calendar3 me-1" aria-hidden="true" />
            Publicado el {fecha}
          </span>
          <a
            className="btn btn-outline-light btn-sm"
            href={project.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <i className="bi bi-github me-1" aria-hidden="true" />
            Ver repositorio
          </a>
        </div>
      </header>

      <div className="row g-4">
        <div className="col-12 col-lg-8">
          <section className="glm-card p-3 p-md-4">
            <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
              <h2 className="h5 fw-semibold mb-0">
                <i className="bi bi-file-earmark-code me-2 text-primary" aria-hidden="true" />
                GLM.md
              </h2>
              <a
                className="small glm-inline-link text-nowrap"
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Ver en GitHub <i className="bi bi-box-arrow-up-right ms-1" aria-hidden="true" />
              </a>
            </div>
            <SanitizedMarkdown source={project.glmMdContent} />
          </section>
        </div>

        <div className="col-12 col-lg-4">
          <aside className="d-flex flex-column gap-4">
            {submissionRows.length > 0 ? (
              <section className="glm-card p-3 p-md-4">
                <h2 className="h6 fw-semibold mb-3">
                  <i className="bi bi-trophy me-2 text-primary" aria-hidden="true" />
                  Desafíos
                </h2>
                <ul className="list-unstyled d-flex flex-column gap-3 mb-0">
                  {submissionRows.map((submission) => (
                    <li
                      key={submission.id}
                      className="d-flex align-items-center justify-content-between gap-2"
                    >
                      <div className="text-truncate">
                        <div className="fw-semibold small text-truncate">{submission.challengeTitle}</div>
                        <div className="small text-body-secondary">
                          {submission.voteCount} {submission.voteCount === 1 ? "voto" : "votos"}
                        </div>
                      </div>
                      <VoteButton
                        submissionId={submission.id}
                        initialVotes={submission.voteCount}
                        initiallyVoted={votedIds.has(submission.id)}
                        authenticated={session !== null}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <section className="glm-card p-3 p-md-4">
              <h2 className="h6 fw-semibold mb-3">¿Qué es GLM.md?</h2>
              <p className="small text-body-secondary mb-0">
                Es el documento que explica qué hace el proyecto, qué modelo GLM usó el autor, cómo
                correrlo y qué aprendió. Es nuestra señal de que el proyecto fue construido de verdad con
                GLM.
              </p>
            </section>
          </aside>
        </div>
      </div>
    </>
  );
}