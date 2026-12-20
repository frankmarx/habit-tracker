// GET /stats data: every habit that isn't archived, with its streaks, rate
// and history grid (stats/streaks.mjs).

import { asc, eq, inArray, ne, and } from 'drizzle-orm'
import { getDb } from '../db/client.mjs'
import { habitEvents, habits } from '../db/schema.mjs'
import { habitStats } from './streaks.mjs'

export async function userStats(user, now = new Date()) {
  const db = await getDb()
  const rows = await db
    .select()
    .from(habits)
    .where(and(eq(habits.userId, user.id), ne(habits.status, 'archived')))
    .orderBy(asc(habits.createdAt))
  if (rows.length === 0) return { habits: [] }

  const events = await db
    .select({ habitId: habitEvents.habitId, periodStart: habitEvents.periodStart })
    .from(habitEvents)
    .where(inArray(habitEvents.habitId, rows.map((r) => r.id)))

  return {
    habits: rows.map((row) => ({
      id: row.id,
      title: row.title,
      icon: row.icon,
      cycle: row.cycle,
      status: row.status,
      ...habitStats(
        row,
        events.filter((e) => e.habitId === row.id).map((e) => e.periodStart),
        user.timezone,
        now,
      ),
    })),
  }
}
