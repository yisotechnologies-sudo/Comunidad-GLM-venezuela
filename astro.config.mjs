import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import cloudflare from '@astrojs/cloudflare';

const isProd = process.env.NODE_ENV === 'production';

export default defineConfig({
  output: 'server',
  adapter: isProd
    ? cloudflare()
    : node({ mode: 'standalone' }),
  site: 'https://comunidad-ia-venezuela.pages.dev',
});