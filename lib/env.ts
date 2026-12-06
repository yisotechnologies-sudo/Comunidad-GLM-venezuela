import { getCloudflareContext } from "@opennextjs/cloudflare";

/**
 * Contrato de variables y bindings que la aplicación espera encontrar en
 * getCloudflareContext().env.
 *
 * En producción se configuran como secrets del Worker (`wrangler secret put ...`)
 * y en local desde el archivo .dev.vars (ver .dev.vars.example).
 *
 * NUNCA escribas valores reales en el código: solo existen en el entorno.
 */
export interface GlmEnv {
  DB: D1Database;
  ASSETS?: Fetcher;
  GITHUB_CLIENT_ID: string;
  GITHUB_CLIENT_SECRET: string;
  GITHUB_TOKEN: string;
  JWT_SECRET: string;
  ADMIN_GITHUB_USERNAMES: string;
}

export class MissingEnvError extends Error {
  public readonly variable: string;

  constructor(variable: string, message: string) {
    super(message);
    this.name = "MissingEnvError";
    this.variable = variable;
  }
}

/**
 * Devuelve el entorno de Cloudflare tipado. Solo lanza si el contexto no es
 * accesible o falta el binding DB; el resto de variables se devuelven vacías
 * para que cada flujo (OAuth, verificación de repos) las valide y degrade
 * con un mensaje claro en lugar de romper toda la aplicación.
 */
export function getEnv(): GlmEnv {
  let raw: Record<string, unknown>;
  try {
    raw = (getCloudflareContext() as unknown as { env: Record<string, unknown> }).env ?? {};
  } catch {
    throw new MissingEnvError(
      "CLOUDFLARE_CONTEXT",
      "No se pudo acceder al contexto de Cloudflare. Corre la app con `npm run dev` (proxy de Wrangler) o despliega con OpenNext. Ver README.",
    );
  }

  if (!raw.DB) {
    throw new MissingEnvError(
      "DB",
      "Falta el binding DB (D1). Revisa wrangler.jsonc y aplica las migraciones con `npm run db:migrate:local`.",
    );
  }

  return {
    DB: raw.DB as D1Database,
    ASSETS: raw.ASSETS as Fetcher | undefined,
    GITHUB_CLIENT_ID: typeof raw.GITHUB_CLIENT_ID === "string" ? raw.GITHUB_CLIENT_ID : "",
    GITHUB_CLIENT_SECRET: typeof raw.GITHUB_CLIENT_SECRET === "string" ? raw.GITHUB_CLIENT_SECRET : "",
    GITHUB_TOKEN: typeof raw.GITHUB_TOKEN === "string" ? raw.GITHUB_TOKEN : "",
    JWT_SECRET: typeof raw.JWT_SECRET === "string" ? raw.JWT_SECRET : "",
    ADMIN_GITHUB_USERNAMES: typeof raw.ADMIN_GITHUB_USERNAMES === "string" ? raw.ADMIN_GITHUB_USERNAMES : "",
  };
}

/** Lista de usuarios de GitHub con acceso a /admin (variable ADMIN_GITHUB_USERNAMES). */
export function adminUsernameList(env: GlmEnv): string[] {
  return env.ADMIN_GITHUB_USERNAMES.split(",")
    .map((username) => username.trim().toLowerCase())
    .filter((username) => username.length > 0);
}
