// Configuración de Next.js con el adaptador de OpenNext para Cloudflare.
// import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// if (process.env.NODE_ENV === "development") {
//   // Expone getCloudflareContext().env en desarrollo mediante el proxy de
//   // Wrangler (lee wrangler.jsonc y .dev.vars). Ver https://opennext.js/cloudflare
//   initOpenNextCloudflareForDev();
// }

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;