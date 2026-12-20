// The test database: PGlite (Postgres compiled to WebAssembly, in memory).
// One per test file, created on first use with every migration in drizzle/
// applied, so it matches the real schema. Gone when the file finishes.

import { PGlite } from '@electric-sql/pglite'
import { drizzle } from 'drizzle-orm/pglite'
import { migrate } from 'drizzle-orm/pglite/migrator'
import { fileURLToPath } from 'node:url'
import * as schema from '../../src/db/schema.mjs'

const migrationsFolder = fileURLToPath(new URL('../../drizzle', import.meta.url))

let client = null
let pending = null

export function getTestDb() {
  pending ??= (async () => {
    client = new PGlite()
    const db = drizzle(client, { schema })
    await migrate(db, { migrationsFolder })
    return db
  })()
  return pending
}

// Empties every app table (migration history is kept).
export async function resetTestDb() {
  if (!pending) return
  await pending
  const { rows } = await client.query("select tablename from pg_tables where schemaname = 'public'")
  if (rows.length === 0) return
  const tables = rows.map((row) => `"${row.tablename}"`).join(', ')
  await client.exec(`truncate ${tables} restart identity cascade`)
}

export async function closeTestDb() {
  if (client) await client.close()
  client = null
  pending = null
}
