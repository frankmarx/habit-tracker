// drizzle-kit settings for `make db-generate` (writes SQL migrations into
// drizzle/ from src/db/schema.mjs; no database connection needed).
// Migrations are applied by scripts/db.mjs, which reads DB_URL from
// Secrets Manager, so no URL is configured here.
import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema.mjs',
  out: './drizzle',
})
