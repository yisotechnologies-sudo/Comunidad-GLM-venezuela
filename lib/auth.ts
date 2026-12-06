import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { SignJWT, jwtVerify } from "jose";
import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { getEnv } from "@/lib/env";

export const SESSION_COOKIE = "glm_session";
export const OAUTH_STATE_COOKIE = "glm_oauth_state";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 días

const JWT_ISSUER = "comunidad-glm-ve";
const JWT_AUDIENCE = "comunidad-glm-ve";

export interface SessionUser {
  id: number;
  username: string;
  avatarUrl: string | null;
  isAdmin: boolean;
}

/** Codifica el JWT_SECRET del entorno. Devuelve null si no es utilizable. */
function sessionSecret(): Uint8Array | null {
  try {
    const env = getEnv();
    if (!env.JWT_SECRET || env.JWT_SECRET.length < 16) return null;
    return new TextEncoder().encode(env.JWT_SECRET);
  } catch {
    return null;
  }
}

/** Firma un JWT HS256 con los datos del usuario para la cookie de sesión. */
export async function signSessionToken(user: SessionUser): Promise<string> {
  const secret = sessionSecret();
  if (!secret) {
    throw new Error("JWT_SECRET no está configurado o es demasiado corto (mínimo 16 caracteres).");
  }
  return await new SignJWT({
    username: user.username,
    avatar_url: user.avatarUrl,
    is_admin: user.isAdmin,
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(String(user.id))
    .setIssuedAt()
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(secret);
}

/**
 * Lee la cookie HttpOnly, verifica el JWT con jose y devuelve el usuario
 * de la sesión (o null si no hay sesión / el token es inválido).
 */
export async function getSession(): Promise<SessionUser | null> {
  const secret = sessionSecret();
  if (!secret) return null;
  try {
    const store = await cookies();
    const token = store.get(SESSION_COOKIE)?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, secret, {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });
    if (!payload.sub) return null;
    const id = Number(payload.sub);
    if (!Number.isInteger(id) || id <= 0) return null;
    return {
      id,
      username: typeof payload.username === "string" ? payload.username : "",
      avatarUrl: typeof payload.avatar_url === "string" ? payload.avatar_url : null,
      isAdmin: payload.is_admin === true,
    };
  } catch {
    return null;
  }
}

/** Para páginas: exige sesión o redirige al flujo OAuth de GitHub. */
export async function requireUser(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) redirect("/api/auth/github");
  return session;
}

/**
 * Para páginas de administración: exige sesión y, además, verifica contra
 * la base de datos que is_admin = 1 (no confía solo en el JWT, que puede
 * estar desactualizado si el admin fue removido).
 */
export async function requireAdminPage(): Promise<SessionUser> {
  const session = await requireUser();
  const db = getDb();
  const [row] = await db.select({ isAdmin: users.isAdmin }).from(users).where(eq(users.id, session.id));
  if (!row?.isAdmin) redirect("/");
  return session;
}

/** Para API: true solo si el usuario existe en D1 con is_admin = 1. */
export async function isAdminUser(userId: number): Promise<boolean> {
  const db = getDb();
  const [row] = await db.select({ isAdmin: users.isAdmin }).from(users).where(eq(users.id, userId));
  return row?.isAdmin === true;
}

/** Opciones de la cookie de sesión. `secure` solo en origins https (local queda funcional). */
export function sessionCookieOptions(origin: string) {
  return {
    httpOnly: true,
    secure: origin.startsWith("https://"),
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}
