// Pure stats math for one habit, from the period starts it was completed in.
// No database here, so it's easy to test. Periods follow the habit's cycle
// now (habits/periods.mjs): a check-in counts for the period that contains
// its period_start.

import { currentPeriod, localDate, periodOf, shiftPeriod } from '../habits/periods.mjs'

// How many periods the history grid shows, per cycle.
export const HISTORY_LENGTH = { daily: 30, weekly: 12, monthly: 12 }

// habit: { cycle, createdAt (Date) }; periodStarts: ['YYYY-MM-DD', ...].
// Returns { currentStreak, bestStreak, total, rate, history }.
//   currentStreak  periods in a row up to now. The current period only
//                  breaks it once it's over, so an unticked "today" still
//                  shows yesterday's streak.
//   history        the last HISTORY_LENGTH periods, oldest first, from the
//                  habit's first period on: [{ start, done }].
//   rate           done / periods in history (0 to 1), null if none yet.
export function habitStats(habit, periodStarts, timezone, now = new Date()) {
  const { cycle } = habit
  const done = new Set(periodStarts.map((start) => periodOf(start, cycle)))
  const current = currentPeriod(cycle, timezone, now)
  const first = periodOf(localDate(habit.createdAt, timezone), cycle)

  let currentStreak = 0
  let cursor = done.has(current) ? current : shiftPeriod(current, cycle, -1)
  while (done.has(cursor)) {
    currentStreak += 1
    cursor = shiftPeriod(cursor, cycle, -1)
  }

  let bestStreak = 0
  let run = 0
  let previous = null
  for (const start of [...done].sort()) {
    run = previous && shiftPeriod(previous, cycle, 1) === start ? run + 1 : 1
    bestStreak = Math.max(bestStreak, run)
    previous = start
  }

  const history = []
  for (let step = HISTORY_LENGTH[cycle] - 1; step >= 0; step -= 1) {
    const start = shiftPeriod(current, cycle, -step)
    if (start >= first || done.has(start)) history.push({ start, done: done.has(start) })
  }
  const doneInHistory = history.filter((p) => p.done).length

  return {
    currentStreak,
    bestStreak,
    total: done.size,
    rate: history.length ? doneInHistory / history.length : null,
    history,
  }
}
