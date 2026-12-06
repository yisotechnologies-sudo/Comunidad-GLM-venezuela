import Link from "next/link";
import ProjectCard, { type ProjectCardData } from "@/components/ProjectCard";
import SearchBar from "@/components/SearchBar";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Galería de proyectos",
};

const PAGE_SIZE = 12;

export default async function ProyectosPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; modelo?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const modelo = sp.modelo?.trim() ?? "";
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);

  // --- DATOS FALSOS PARA VER EL DISEÑO EN LOCAL ---
  const allItems: ProjectCardData[] = [
    {
      id: 1,
      slug: "analizador-glm",
      title: "Analizador de Datos con GLM",
      description: "Herramienta para procesar archivos CSV usando el modelo GLM-4.7-Flash.",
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
      description: "Asistente virtual para atención al cliente en español, construido con GLM-5.2.",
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
    },
    {
      id: 4,
      slug: "api-traduccion",
      title: "API de Traducción Automática",
      description: "Backend en Node.js que usa GLM-4 para traducir documentos técnicos.",
      glmModel: "GLM-4.7-Flash",
      glmMdVerified: 1,
      status: "approved",
      createdAt: new Date().toISOString(),
      authorUsername: "juan_dev",
      authorAvatarUrl: "https://avatars.githubusercontent.com/u/9919?v=4",
    }
  ];

  // Filtro básico en memoria para que la barra de búsqueda no se sienta muerta
  let filteredItems = allItems;
  if (q) {
    filteredItems = filteredItems.filter(item => 
      item.title.toLowerCase().includes(q.toLowerCase()) || 
      item.description.toLowerCase().includes(q.toLowerCase())
    );
  }
  if (modelo) {
    filteredItems = filteredItems.filter(item => item.glmModel === modelo);
  }

  const items = filteredItems;
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const modelRows = [
    { model: "GLM-4.7-Flash" }, 
    { model: "GLM-5.2" }, 
    { model: "GLM-4.6" }
  ];
  // -------------------------------------------------

  function pageHref(target: number): string {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (modelo) params.set("modelo", modelo);
    if (target > 1) params.set("page", String(target));
    const qs = params.toString();
    return qs ? `/proyectos?${qs}` : "/proyectos";
  }

  return (
    <>
      <header className="py-3 py-md-4">
        <h1 className="glm-section-title h2 mb-2">Galería de proyectos</h1>
        <p className="text-body-secondary mb-0">
          Proyectos aprobados por la moderación, todos con repositorio público y GLM.md revisado.
        </p>
      </header>

      <SearchBar models={modelRows.map((row) => row.model)} q={q} model={modelo} />

      {items.length > 0 ? (
        <>
          <div className="row g-3 g-md-4">
            {items.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>

          {totalPages > 1 ? (
            <nav aria-label="Paginación de proyectos" className="mt-5">
              <ul className="pagination glm-pagination justify-content-center mb-0">
                <li className={`page-item${page <= 1 ? " disabled" : ""}`}>
                  <Link className="page-link" href={pageHref(page - 1)} aria-label="Página anterior">
                    <i className="bi bi-chevron-left" aria-hidden="true" />
                  </Link>
                </li>
                {Array.from({ length: totalPages }, (_, index) => index + 1)
                  .filter((target) => Math.abs(target - page) < 3 || target === 1 || target === totalPages)
                  .map((target, index, arr) => (
                    <React.Fragment key={target}>
                      {index > 0 && target - arr[index - 1] > 1 ? (
                        <li className="page-item disabled">
                          <span className="page-link">...</span>
                        </li>
                      ) : null}
                      <li className={`page-item${target === page ? " active" : ""}`}>
                        <Link className="page-link" href={pageHref(target)}>
                          {target}
                        </Link>
                      </li>
                    </React.Fragment>
                  ))}
                <li className={`page-item${page >= totalPages ? " disabled" : ""}`}>
                  <Link className="page-link" href={pageHref(page + 1)} aria-label="Página siguiente">
                    <i className="bi bi-chevron-right" aria-hidden="true" />
                  </Link>
                </li>
              </ul>
            </nav>
          ) : null}
        </>
      ) : (
        <div className="glm-empty-state">
          <i className="bi bi-search fs-2 d-block mb-2" aria-hidden="true" />
          {q || modelo ? (
            <p className="mb-0">
              No encontramos proyectos que coincidan con la búsqueda. Prueba con otros términos.
            </p>
          ) : (
            <p className="mb-0">
              Todavía no hay proyectos aprobados. Publica el primero desde tu{" "}
              <Link href="/dashboard" className="glm-inline-link">
                dashboard
              </Link>
              .
            </p>
          )}
        </div>
      )}

      <p className="small text-body-secondary mt-4 mb-0">
        {total} {total === 1 ? "proyecto" : "proyectos"} · página {page} de {totalPages}
      </p>
    </>
  );
}