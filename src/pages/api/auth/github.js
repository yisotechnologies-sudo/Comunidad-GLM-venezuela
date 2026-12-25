export const GET = async ({ redirect, url, cookies }) => {
  const clientId = import.meta.env.GITHUB_CLIENT_ID;
  if (!clientId) return redirect("/?error=oauth_config");

  // State aleatorio (anti-CSRF)
  const stateBytes = new Uint8Array(32);
  crypto.getRandomValues(stateBytes);
  const state = Array.from(stateBytes).map((b) => b.toString(16).padStart(2, "0")).join("");

  cookies.set("oauth_state", state, {
    path: "/",
    httpOnly: true,
    secure: import.meta.env.PROD,
    sameSite: "lax",
    maxAge: 60 * 10, // 10 min
  });

  const redirectUri = `${url.origin}/api/auth/callback`;
  const scope = "read:user";

  return redirect(
    `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${scope}&state=${state}`
  );
};