import { queryDatabase } from "../../../lib/db";

export const GET = async ({ url, redirect, cookies }) => {
  const code = url.searchParams.get("code");
  if (!code) return redirect("/?error=no_code");

  // 1. Intercambiar el código por un token de acceso
  const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      client_id: import.meta.env.GITHUB_CLIENT_ID,
      client_secret: import.meta.env.GITHUB_CLIENT_SECRET,
      code,
    }),
  });
  const tokenData = await tokenRes.json();
  const accessToken = tokenData.access_token;

  // 2. Obtener los datos del usuario desde GitHub
  const userRes = await fetch("https://api.github.com/user", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const user = await userRes.json();

  // 3. Guardar en la base de datos D1 si es un usuario nuevo
  const existingUser = await queryDatabase("SELECT * FROM users WHERE github_id = ?", [user.id]);
  
  if (existingUser.length === 0) {
    const now = new Date().toISOString();
    await queryDatabase(
      "INSERT INTO users (github_id, username, avatar_url, created_at) VALUES (?, ?, ?, ?)",
      [user.id, user.login, user.avatar_url, now]
    );
  }

  // 4. Obtener el ID real de la base de datos y verificar si es admin
  const dbUser = await queryDatabase("SELECT id, is_admin FROM users WHERE github_id = ?", [user.id]);
  const internalUserId = dbUser[0].id;
  const isAdmin = dbUser[0].is_admin === 1; // Convertimos el 1/0 de SQLite a booleano

  // 5. Crear la cookie de sesión con todos los datos
  cookies.set("session", JSON.stringify({ 
    id: internalUserId, 
    username: user.login,
    github_id: user.id,
    is_admin: isAdmin 
  }), {
    path: "/",
    httpOnly: true,
    secure: false, // Recuerda cambiar a true cuando despliegues en producción con HTTPS
    maxAge: 60 * 60 * 24 * 7, // 7 días
  });

  return redirect("/");
};