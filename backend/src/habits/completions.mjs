// Marking a habit done (or not) for its current period: a habit_events row
// per completion. Only active habits can be checked off; paused and archived
// ones keep their history but take no new check-ins.

import { and, eq, gte, inArray } from 'drizzle-orm'
import { getDb } from '../db/client.mjs'
import { habitEvents } from '../db/schema.mjs'
import { findHabitRow, getHabit } from './habits.mjs'
import { currentPeriod, periodOf, shiftPeriod } from './periods.mjs'

// { habit } after the change, or { error } to send as the response.
// note (done only): saved on the check-in; marking done again with a note
// replaces it, without one keeps the old note.
export async function setDone(user, habitId, done, { note = null, now = new Date() } = {}) {
  const row = await findHabitRow(user, habitId)
  if (!row) return { error: { statusCode: 404, body: { error: 'Habit not found' } } }
  if (row.status !== 'active') {
    return { error: { statusCode: 409, body: { error: `This habit is ${row.status}. Make it active first.` } } }
  }

  const db = await getDb()
  const start = currentPeriod(row.cycle, user.timezone, now)
  if (done) {
    // A second tap (or a retry) for the same period adds nothing.
    const insert = db.insert(habitEvents).values({ habitId: row.id, periodStart: start, note })
    await (note
      ? insert.onConflictDoUpdate({ target: [habitEvents.habitId, habitEvents.periodStart], set: { note } })
      : insert.onConflictDoNothing())
  } else {
    // Undo every check-in that counts for this period (more than one only
    // when the habit's cycle was changed during it).
    const next = shiftPeriod(start, row.cycle, 1)
    const events = await db
      .select({ id: habitEvents.id, periodStart: habitEvents.periodStart })
      .from(habitEvents)
      .where(and(eq(habitEvents.habitId, row.id), gte(habitEvents.periodStart, start)))
    const ids = events.filter((e) => e.periodStart < next && periodOf(e.periodStart, row.cycle) === start).map((e) => e.id)
    if (ids.length > 0) await db.delete(habitEvents).where(inArray(habitEvents.id, ids))
  }
  return { habit: await getHabit(user, habitId, now) }
}
