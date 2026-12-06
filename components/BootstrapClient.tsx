"use client";

import { useEffect } from "react";

/**
 * Carga el bundle de JavaScript de Bootstrap en el cliente para que
 * funcionen los componentes interactivos: navbar colapsable, dropdowns
 * y cualquier widget basado en data-bs-*.
 */
export default function BootstrapClient() {
  useEffect(() => {
    void import("bootstrap/dist/js/bootstrap.bundle.min.js");
  }, []);
  return null;
}
