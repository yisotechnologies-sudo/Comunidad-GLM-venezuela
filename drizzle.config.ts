import { defineConfig } from "drizzle-kit";

// Genera las migraciones SQL para D1 (SQLite) a partir de lib/db/schema.ts.
// Comando: npm run db:generate
export default defineConfig({
  dialect: "sqlite",
  schema: "./lib/db/schema.ts",
  out: "./migrations",
});
