import { drizzle } from "drizzle-orm/d1";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { MissingEnvError } from "@/lib/env";
import * as schema from "./schema";

/**
 * Instancia de Drizzle ORM sobre el binding D1 del Worker.
 * Se crea por llamada (los handlers son stateless) usando el contexto
 * de Cloudflare que expone @opennextjs/cloudflare.
 */
export function getDb() {
  let db: D1Database | undefined;
  try {
    const env = (getCloudflareContext() as unknown as { env: { DB?: D1Database } }).env ?? {};
    db = env.DB;
  } catch {
    throw new MissingEnvError(
      "DB",
      "No se pudo acceder al contexto de Cloudflare para leer el binding DB. Corre con `npm run dev` o despliega con OpenNext (ver README).",
    );
  }
  if (!db) {
    throw new MissingEnvError(
      "DB",
      "El binding DB (D1) no está disponible. Revisa wrangler.jsonc y aplica las migraciones con `npm run db:migrate:local`.",
    );
  }
  return drizzle(db, { schema });
}

export type Db = ReturnType<typeof getDb>;
