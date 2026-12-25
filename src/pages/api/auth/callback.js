import { queryDatabase } from "../../../lib/db";
import { signSession } from "../../../lib/session";

export const GET = async ({ url, redirect, cookies }) => {
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  if (!code) return redirect("/?error=no_code");

  // 1. Validar state (anti-CSRF)
  const savedState = cookies.get("oauth_state")?.value;
  if (!state || !savedState || state !== savedState) {
    return redirect("/?error=oauth_state");
  }
  cookies.delete("oauth_state", { path: "/" });

  // 2. Intercambiar code por token
  const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      client_id: import.meta.env.GITHUB_CLIENT_ID,
      client_secret: import.meta.env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: `${url.origin}/api/auth/callback`,
    }),
  });
  const tokenData = await tokenRes.json();
  const accessToken = tokenData.access_token;
  if (!accessToken) return redirect("/?error=oauth_token");

  // 3. Perfil de GitHub
  const userRes = await fetch("https://api.github.com/user", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const user = await userRes.json();
  if (!user?.id) return redirect("/?error=oauth_profile");

  // 4. Upsert en D1
  const existingUser = await queryDatabase("SELECT * FROM users WHERE github_id = ?", [user.id]);
  if (existingUser.length === 0) {
    const now = new Date().toISOString();
    await queryDatabase(
      "INSERT INTO users (github_id, username, avatar_url, created_at) VALUES (?, ?, ?, ?)",
      [user.id, user.login, user.avatar_url, now]
    );
  }

  const dbUser = await queryDatabase("SELECT id, is_admin FROM users WHERE github_id = ?", [user.id]);
  const internalUserId = dbUser[0].id;
  const isAdmin = dbUser[0].is_admin === 1;

  const secret = import.meta.env.SESSION_SECRET || process.env.SESSION_SECRET;
  if (!secret) {
    console.error("SESSION_SECRET no está configurado");
    return redirect("/?error=oauth_config");
  }

  const token = await signSession(
    { id: internalUserId, username: user.login, github_id: user.id, is_admin: isAdmin },
    secret
  );

  cookies.set("session", token, {
    path: "/",
    httpOnly: true,
    secure: import.meta.env.PROD,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
  });

  return redirect("/");
};