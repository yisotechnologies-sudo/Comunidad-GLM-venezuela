import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

const isCodespaces = process.env.CODESPACES === 'true';
const codespaceName = process.env.CODESPACE_NAME;
const publicOrigin =
  isCodespaces && codespaceName
    ? `https://${codespaceName}-5173.app.github.dev`
    : 'http://localhost:5173';

export default defineConfig({
  base: '/static/', // ← alinea con STATIC_URL de Django
  plugins: [vue()],
  build: {
    manifest: true,
    outDir: 'dist',
    rollupOptions: {
      input: 'src/app.ts',
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    origin: publicOrigin,
    cors: true, // ← permite el origen de Codespaces
    allowedHosts: isCodespaces ? ['.app.github.dev'] : true, // ← acepta el host de Codespaces
    hmr: isCodespaces ? { clientPort: 443, protocol: 'wss' } : true,
  },
});