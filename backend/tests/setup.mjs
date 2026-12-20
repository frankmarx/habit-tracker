// Runs before every test file. Swaps everything outside this process for
// fakes, so no test can touch AWS or Neon:
//   Secrets Manager → a fixed fake secret
//   getDb()         → PGlite, an in-memory Postgres with our migrations
//   Cognito         → whoever signInAs() says (helpers/auth.mjs)
// The database is emptied, the clock is real again and nobody is signed in
// before each test.

import { afterAll, beforeEach, vi } from 'vitest'
import { closeTestDb, resetTestDb } from './helpers/testDb.mjs'
import { signOut } from './helpers/auth.mjs'

vi.mock('../src/config/secretsAccess.mjs', () => ({
  loadSecrets: async () => ({ dbUrl: null }),
  readSecret: async () => {
    throw new Error('Tests must not read Secrets Manager')
  },
}))

vi.mock('../src/db/client.mjs', async (importOriginal) => {
  const { getTestDb } = await import('./helpers/testDb.mjs')
  return { ...(await importOriginal()), getDb: getTestDb }
})

vi.mock('../src/accounts/auth.mjs', async () => {
  const { verifyRequest } = await import('./helpers/auth.mjs')
  return { verifyRequest }
})

beforeEach(async () => {
  vi.useRealTimers()
  signOut()
  await resetTestDb()
})

afterAll(closeTestDb)
