import { NextResponse } from "next/server";
import { OAUTH_STATE_COOKIE } from "@/lib/auth";
import { getEnv, type GlmEnv } from "@/lib/env";

const GITHUB_AUTHORIZE_URL = "https://github.com/login/oauth/authorize";
const OAUTH_SCOPE = "read:user";
const OAUTH_STATE_MAX_AGE = 600; // 10 minutos

/**
 * GET /api/auth/github
 * Inicia el flujo OAuth de GitHub: redirige a la pantalla de autorización
 * con un state aleatorio que se guarda en una cookie HttpOnly para validar
 * el callback (protección contra CSRF).
 */
export async function GET(request: Request) {
  const origin = new URL(request.url).origin;

  let env: GlmEnv;
  try {
    env = getEnv();
  } catch {
    return NextResponse.redirect(`${origin}/?error=oauth_config`);
  }

  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
    return NextResponse.redirect(`${origin}/?error=oauth_config`);
  }

  const state = crypto.randomUUID();
  const params = new URLSearchParams({
    client_id: env.GITHUB_CLIENT_ID,
    redirect_uri: `${origin}/api/auth/github/callback`,
    scope: OAUTH_SCOPE,
    state,
    allow_signup: "true",
  });

  const response = NextResponse.redirect(`${GITHUB_AUTHORIZE_URL}?${params.toString()}`);
  response.cookies.set(OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    secure: origin.startsWith("https://"),
    sameSite: "lax",
    path: "/",
    maxAge: OAUTH_STATE_MAX_AGE,
  });
  return response;
}
