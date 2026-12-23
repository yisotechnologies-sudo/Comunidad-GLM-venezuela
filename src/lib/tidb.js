import { connect } from '@tidbcloud/serverless';

let cachedClient = null;

export function getTiDB() {
  if (cachedClient) return cachedClient;

  const url = import.meta.env.URL_TIDB || process.env.URL_TIDB;
  if (!url) throw new Error('URL_TIDB no está configurada en .env');

  cachedClient = connect({ url });
  return cachedClient;
}