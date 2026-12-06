import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import {
  OAUTH_STATE_COOKIE,
  SESSION_COOKIE,
  sessionCookieOptions,
  signSessionToken,
} from "@/lib/auth";
import { getDb } from "@/lib/db";
import { users, type User } from "@/lib/db/schema";
import { adminUsernameList, getEnv, type GlmEnv } from "@/lib/env";
import { exchangeCodeForToken, fetchGitHubUser } from "@/lib/github";

/**
 * GET /api/auth/github/callback
 * 1. Valida el parámetro state contra la cookie (CSRF).
 * 2. Intercambia code por access_token con GitHub.
 * 3. Lee el perfil y crea/actualiza el usuario en D1
 *    (is_admin se sincroniza con ADMIN_GITHUB_USERNAMES en cada login).
 * 4. Firma un JWT (jose) y lo guarda en cookie HttpOnly.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = url.origin;
  const fail = (reason: string) => NextResponse.redirect(`${origin}/?error=${reason}`);

  let env: GlmEnv;
  try {
    env = getEnv();
  } catch {
    return fail("oauth_config");
  }
  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET || !env.JWT_SECRET) {
    return fail("oauth_config");
  }

  if (url.searchParams.get("error") === "access_denied") {
    return fail("oauth_denied");
  }

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const store = await cookies();
  const savedState = store.get(OAUTH_STATE_COOKIE)?.value;
  if (!code || !state || !savedState || state !== savedState) {
    return fail("oauth_state");
  }

  const accessToken = await exchangeCodeForToken(
    env.GITHUB_CLIENT_ID,
    env.GITHUB_CLIENT_SECRET,
    code,
    `${origin}/api/auth/github/callback`,
  );
  if (!accessToken) {
    return fail("oauth_token");
  }

  const profile = await fetchGitHubUser(accessToken);
  if (!profile) {
    return fail("oauth_profile");
  }

  const isAdmin = adminUsernameList(env).includes(profile.login.toLowerCase());
  const db = getDb();

  let sessionUser: User;
  try {
    sessionUser = await upsertUser(db, profile, isAdmin);
  } catch {
    return fail("oauth_db");
  }

  let token: string;
  try {
    token = await signSessionToken({
      id: sessionUser.id,
      username: sessionUser.username,
      avatarUrl: sessionUser.avatarUrl,
      isAdmin: sessionUser.isAdmin,
    });
  } catch {
    return fail("oauth_config");
  }

  const response = NextResponse.redirect(`${origin}/dashboard`);
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(origin));
  response.cookies.set(OAUTH_STATE_COOKIE, "", {
    httpOnly: true,
    secure: origin.startsWith("https://"),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}

/** Crea o actualiza el usuario en D1 por github_id (username/avatar pueden cambiar). */
async function upsertUser(
  db: ReturnType<typeof getDb>,
  profile: { id: number; login: string; avatarUrl: string | null },
  isAdmin: boolean,
): Promise<User> {
  const [existing] = await db.select().from(users).where(eq(users.githubId, profile.id));
  if (existing) {
    const [updated] = await db
      .update(users)
      .set({ username: profile.login, avatarUrl: profile.avatarUrl, isAdmin })
      .where(eq(users.id, existing.id))
      .returning();
    if (!updated) throw new Error("No se pudo actualizar el usuario.");
    return updated;
  }
  const [created] = await db
    .insert(users)
    .values({
      githubId: profile.id,
      username: profile.login,
      avatarUrl: profile.avatarUrl,
      isAdmin,
      createdAt: new Date(),
    })
    .returning();
  if (!created) throw new Error("No se pudo crear el usuario.");
  return created;
}
