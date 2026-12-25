// src/lib/db.js

async function getCloudflareDb() {
  const { env } = await import('cloudflare:workers');
  if (!env?.DB) throw new Error('D1 binding "DB" no está configurado');
  return env.DB;
}

export async function queryDatabase(sql, params = []) {
  const isDev = import.meta.env.DEV;

  if (isDev) {
    // DESARROLLO: API REST de Cloudflare
    const accountId = import.meta.env.CLOUDFLARE_ACCOUNT_ID;
    const databaseId = import.meta.env.CLOUDFLARE_DATABASE_ID;
    const apiToken = import.meta.env.CLOUDFLARE_API_TOKEN;

    const res = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/d1/database/${databaseId}/query`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ sql, params }),
      }
    );
    const data = await res.json();
    if (!data.success) throw new Error(JSON.stringify(data.errors));
    return data.result[0].results;
  }

  // PRODUCCIÓN: binding nativo de Cloudflare Workers
  const db = await getCloudflareDb();
  const cleanParams = params.map((p) => (p === undefined ? null : p));
  const stmt = db.prepare(sql).bind(...cleanParams);
  const result = await stmt.all();
  return result?.results ?? [];
}