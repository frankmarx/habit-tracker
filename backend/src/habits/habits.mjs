// A user's habits in Postgres, each returned with where it stands in its
// current period (done or not). Every query is scoped to the user, so one
// user can never read or change another's habit.

import { and, asc, eq, inArray } from 'drizzle-orm'
import { getDb } from '../db/client.mjs'
import { habitEvents, habits } from '../db/schema.mjs'
import { currentPeriod, periodOf } from './periods.mjs'
import { habitStats } from '../stats/streaks.mjs'

// What the app gets for each habit.
export function toHabit(row, period) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    icon: row.icon,
    cycle: row.cycle,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    period, // { start: 'YYYY-MM-DD', done, note, streak }
  }
}

// Current period, whether it's done (and its note), and the current streak,
// for each habit. An event counts for the period that contains its
// period_start under the habit's cycle now, so switching a habit from daily
// to weekly keeps this week's check-ins.
async function withPeriods(rows, timezone, now) {
  if (rows.length === 0) return []
  const db = await getDb()
  const events = await db
    .select({ habitId: habitEvents.habitId, periodStart: habitEvents.periodStart, note: habitEvents.note })
    .from(habitEvents)
    .where(inArray(habitEvents.habitId, rows.map((r) => r.id)))

  return rows.map((row) => {
    const start = currentPeriod(row.cycle, timezone, now)
    const own = events.filter((e) => e.habitId === row.id)
    const current = own.filter((e) => periodOf(e.periodStart, row.cycle) === start)
    const { currentStreak } = habitStats(row, own.map((e) => e.periodStart), timezone, now)
    return toHabit(row, {
      start,
      done: current.length > 0,
      note: current.find((e) => e.note)?.note ?? null,
      streak: currentStreak,
    })
  })
}

export async function listHabits(user, now = new Date()) {
  const db = await getDb()
  const rows = await db.select().from(habits).where(eq(habits.userId, user.id)).orderBy(asc(habits.createdAt))
  return withPeriods(rows, user.timezone, now)
}

// The habit row, or null if it isn't this user's.
export async function findHabitRow(user, habitId) {
  if (!isUuid(habitId)) return null
  const db = await getDb()
  const [row] = await db
    .select()
    .from(habits)
    .where(and(eq(habits.id, habitId), eq(habits.userId, user.id)))
  return row ?? null
}

export async function getHabit(user, habitId, now = new Date()) {
  const row = await findHabitRow(user, habitId)
  return row ? (await withPeriods([row], user.timezone, now))[0] : null
}

export async function createHabit(user, values, now = new Date()) {
  const db = await getDb()
  const [row] = await db
    .insert(habits)
    .values({ ...values, userId: user.id })
    .returning()
  return (await withPeriods([row], user.timezone, now))[0]
}

// null if the habit isn't this user's.
export async function updateHabit(user, habitId, values, now = new Date()) {
  if (!isUuid(habitId)) return null
  const db = await getDb()
  const [row] = await db
    .update(habits)
    .set(values)
    .where(and(eq(habits.id, habitId), eq(habits.userId, user.id)))
    .returning()
  return row ? (await withPeriods([row], user.timezone, now))[0] : null
}

// null if the habit isn't this user's. Events go with it (cascade).
export async function deleteHabit(user, habitId) {
  if (!isUuid(habitId)) return null
  const db = await getDb()
  const [row] = await db
    .delete(habits)
    .where(and(eq(habits.id, habitId), eq(habits.userId, user.id)))
    .returning({ id: habits.id })
  return row ?? null
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export const isUuid = (value) => UUID.test(value ?? '')
