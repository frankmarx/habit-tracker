// Accounts in Postgres. Cognito does sign-in; this table keeps one row per
// Cognito user (by its `sub`) so habits can point at it, plus the user's
// time zone.

import { eq } from 'drizzle-orm'
import { getDb } from '../db/client.mjs'
import { users } from '../db/schema.mjs'

// Finds the user's row, creating it on their first request. Name and email
// follow Cognito; timezone (when given) follows the app.
export async function upsertUser({ sub, email, name, timezone }) {
  const db = await getDb()
  const existing = await findUserBySub(sub)
  const profile = { email: (email ?? '').trim().toLowerCase(), name: name ?? null }
  if (timezone) profile.timezone = timezone

  if (!existing) {
    const [user] = await db
      .insert(users)
      .values({ cognitoSub: sub, ...profile })
      .onConflictDoUpdate({ target: users.cognitoSub, set: profile })
      .returning()
    return user
  }

  const changed = Object.entries(profile).some(([key, value]) => existing[key] !== value)
  if (!changed) return existing
  const [user] = await db.update(users).set(profile).where(eq(users.id, existing.id)).returning()
  return user
}

export async function findUserBySub(sub) {
  const db = await getDb()
  const [user] = await db.select().from(users).where(eq(users.cognitoSub, sub))
  return user ?? null
}
