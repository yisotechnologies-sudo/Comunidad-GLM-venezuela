import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Configuración del adaptador de OpenNext para Cloudflare.
// Todo corre en un solo Worker: SSR + API routes + assets estáticos.
export default defineCloudflareConfig();
