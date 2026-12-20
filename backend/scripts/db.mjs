// Applies or lists database migrations (drizzle/) for one environment.
//   node scripts/db.mjs migrate development|production   apply pending migrations
//   node scripts/db.mjs status  development|production   list applied / pending
// Normally run through the Makefile (make db-migrate-dev, ...).

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { openDatabase } from './env.mjs'
import { c, elapsed, ok, skip } from './log.mjs'

const MIGRATIONS = new URL('../drizzle/', import.meta.url)
const [command, envName] = process.argv.slice(2)

if (command !== 'migrate' && command !== 'status') {
  console.error('Usage: node scripts/db.mjs migrate|status development|production')
  process.exit(1)
}

const journal = JSON.parse(readFileSync(new URL('meta/_journal.json', MIGRATIONS)))
const { pool, db } = await openDatabase(envName, `Habit Tracker DB · ${command}`)

async function appliedTimes() {
  const { rows } = await pool
    .query('select created_at from drizzle.__drizzle_migrations order by created_at')
    .catch(() => ({ rows: [] })) // table doesn't exist before the first migration
  return new Set(rows.map((row) => Number(row.created_at)))
}

try {
  const start = Date.now()
  const before = await appliedTimes()
  if (command === 'migrate') await migrate(db, { migrationsFolder: fileURLToPath(MIGRATIONS) })
  const after = command === 'migrate' ? await appliedTimes() : before

  let pending = 0
  for (const entry of journal.entries) {
    if (!after.has(entry.when)) {
      pending += 1
      console.log(`  ${c.yellow('○')} ${entry.tag}  ${c.dim('pending')}`)
    } else if (!before.has(entry.when)) {
      ok(entry.tag, 'applied just now')
    } else {
      skip(entry.tag, 'applied')
    }
  }
  const fresh = after.size - before.size
  console.log(
    `\n  ${command === 'migrate' ? `${c.bold(fresh)} applied, ` : ''}${c.bold(pending)} pending ${c.dim(`(${elapsed(start)})`)}\n`,
  )
} finally {
  await pool.end()
}
