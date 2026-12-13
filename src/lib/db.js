// src/lib/db.js
export async function queryDatabase(sql, params = []) {
  const isDev = import.meta.env.DEV;

  if (isDev) {
    // MODO LOCAL: Usamos la API REST de Cloudflare
    const accountId = import.meta.env.CLOUDFLARE_ACCOUNT_ID;
    const databaseId = import.meta.env.CLOUDFLARE_DATABASE_ID;
    const apiToken = import.meta.env.CLOUDFLARE_API_TOKEN;

    const res = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/d1/database/${databaseId}/query`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ sql, params }),
      }
    );
    const data = await res.json();
    if (!data.success) throw new Error(JSON.stringify(data.errors));
    return data.result[0].results;
  } else {
    // MODO PRODUCCIÓN: Usamos el binding nativo de Cloudflare
    // (Cuando lo despleguemos, Astro ya tendrá acceso a env.DB)
    const { env } = Astro.locals.runtime;
    const stmt = env.DB.prepare(sql).bind(...params);
    return await stmt.all();
  }
}