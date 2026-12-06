"use client";

import { useEffect, useState } from "react";
import { marked } from "marked";
import DOMPurify from "dompurify";

// GitHub Flavored Markdown con saltos de línea estilo GitHub.
marked.setOptions({ gfm: true, breaks: true });

/**
 * Renderiza el GLM.md con marked y lo desinfecta con DOMPurify ANTES de
 * inyectarlo en el DOM. La desinfección corre en el navegador porque jsdom
 * no está disponible dentro de Cloudflare Workers; en SSR se muestra un
 * placeholder y el contenido aparece en cuanto el componente hidrata.
 */
export default function SanitizedMarkdown({ source }: { source: string }) {
  const [html, setHtml] = useState("");

  useEffect(() => {
    const raw = marked.parse(source, { async: false });
    setHtml(DOMPurify.sanitize(raw));
  }, [source]);

  if (!html) {
    return (
      <p className="text-body-secondary small mb-0" aria-busy="true">
        <i className="bi bi-arrow-repeat me-1" aria-hidden="true" />
        Cargando contenido de GLM.md...
      </p>
    );
  }

  return <div className="glm-md" dangerouslySetInnerHTML={{ __html: html }} />;
}
