const GITHUB_API = "https://api.github.com";
const GITHUB_OAUTH_TOKEN_URL = "https://github.com/login/oauth/access_token";

export interface RepoInfo {
  owner: string;
  repo: string;
}

export interface GitHubProfile {
  id: number;
  login: string;
  avatarUrl: string | null;
}

export type RepoVerification =
  | { ok: true; verified: boolean; repoFullName: string; remoteGlmMd: string }
  | { ok: false; message: string };

/** Extrae owner/repo de una URL tipo https://github.com/usuario/repo(.git) */
export function parseRepoUrl(repoUrl: string): RepoInfo | null {
  const match = repoUrl.trim().match(/^https?:\/\/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)\/?$/i);
  if (!match) return null;
  return { owner: match[1], repo: match[2].replace(/\.git$/i, "") };
}

/** Normaliza contenido markdown para comparar: saltos CRLF y espacios finales. */
export function normalizeMarkdown(content: string): string {
  return content
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+$/gm, "")
    .trim();
}

function githubHeaders(token: string): Record<string, string> {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "comunidad-glm-ve",
  };
}

function decodeBase64Utf8(base64: string): string {
  const compact = base64.replace(/\s/g, "");
  const binary = atob(compact);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/**
 * Intercambia el código de OAuth por un access_token de GitHub.
 */
export async function exchangeCodeForToken(
  clientId: string,
  clientSecret: string,
  code: string,
  redirectUri: string,
): Promise<string | null> {
  const response = await fetch(GITHUB_OAUTH_TOKEN_URL, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      redirect_uri: redirectUri,
    }),
  });
  if (!response.ok) return null;
  const json = (await response.json()) as { access_token?: string };
  return typeof json.access_token === "string" && json.access_token.length > 0 ? json.access_token : null;
}

/** Obtiene el perfil público del usuario autenticado (GET /user). */
export async function fetchGitHubUser(accessToken: string): Promise<GitHubProfile | null> {
  const response = await fetch(`${GITHUB_API}/user`, {
    headers: githubHeaders(accessToken),
  });
  if (!response.ok) return null;
  const json = (await response.json()) as { id?: number; login?: string; avatar_url?: string | null };
  if (typeof json.id !== "number" || typeof json.login !== "string") return null;
  return {
    id: json.id,
    login: json.login,
    avatarUrl: typeof json.avatar_url === "string" ? json.avatar_url : null,
  };
}

/**
 * Verificación contra la API de GitHub usando el GITHUB_TOKEN del servidor:
 *  1. El repositorio existe y es público.
 *  2. Existe un archivo GLM.md / glm.md / Glm.md en la raíz.
 *  3. El contenido remoto coincide exactamente con el enviado
 *     (normalizando saltos de línea y espacios finales).
 */
export async function verifyRepoAndGlmMd(
  githubToken: string,
  repoUrl: string,
  submittedGlmMd: string,
): Promise<RepoVerification> {
  if (!githubToken) {
    return {
      ok: false,
      message:
        "El servidor no tiene GITHUB_TOKEN configurado para validar repositorios. Configúralo en .dev.vars (local) o con `wrangler secret put GITHUB_TOKEN` (producción).",
    };
  }
  const parsed = parseRepoUrl(repoUrl);
  if (!parsed) {
    return {
      ok: false,
      message: "La URL del repositorio debe tener el formato https://github.com/usuario/repo.",
    };
  }

  let repoRes: Response;
  try {
    repoRes = await fetch(`${GITHUB_API}/repos/${parsed.owner}/${parsed.repo}`, {
      headers: githubHeaders(githubToken),
    });
  } catch {
    return { ok: false, message: "No pudimos comunicarnos con la API de GitHub. Intenta de nuevo en unos segundos." };
  }

  if (repoRes.status === 404) {
    return {
      ok: false,
      message: `El repositorio ${parsed.owner}/${parsed.repo} no existe (o es privado y el token no puede verlo).`,
    };
  }
  if (!repoRes.ok) {
    return {
      ok: false,
      message: `GitHub respondió ${repoRes.status} al consultar el repositorio. Si el problema persiste, revisa los límites de rate de tu GITHUB_TOKEN.`,
    };
  }

  const repoJson = (await repoRes.json()) as { private?: boolean; full_name?: string };
  if (repoJson.private === true) {
    return {
      ok: false,
      message: "Solo aceptamos repositorios públicos para que la comunidad pueda revisar tu GLM.md.",
    };
  }
  const repoFullName =
    typeof repoJson.full_name === "string" ? repoJson.full_name : `${parsed.owner}/${parsed.repo}`;

  const candidates = ["GLM.md", "glm.md", "Glm.md"];
  let remoteGlmMd: string | null = null;
  for (const fileName of candidates) {
    const fileRes = await fetch(`${GITHUB_API}/repos/${repoFullName}/contents/${fileName}`, {
      headers: githubHeaders(githubToken),
    });
    if (fileRes.ok) {
      const fileJson = (await fileRes.json()) as { content?: string; encoding?: string };
      if (fileJson.content && fileJson.encoding === "base64") {
        remoteGlmMd = decodeBase64Utf8(fileJson.content);
        break;
      }
    }
  }

  if (remoteGlmMd === null) {
    return {
      ok: false,
      message: `No encontramos GLM.md en la raíz de ${repoFullName}. Agrégalo explicando qué hace el proyecto, qué modelo GLM usaste, cómo correrlo y qué aprendiste, y vuelve a intentar.`,
    };
  }

  const verified = normalizeMarkdown(remoteGlmMd) === normalizeMarkdown(submittedGlmMd);
  return { ok: true, verified, repoFullName, remoteGlmMd };
}
