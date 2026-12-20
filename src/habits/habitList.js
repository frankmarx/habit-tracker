// Pure helpers for the overview: which habits show on which tab, grouped by
// cycle, and the "3 of 5 done" count.

import { CYCLES, CYCLE_LABELS } from '../../backend/src/habits/habitOptions.mjs'

export const TABS = [
  { value: 'current', label: 'Habits' },
  { value: 'archived', label: 'Archived' },
]

const onTab = (habit, tab) => (tab === 'archived' ? habit.status === 'archived' : habit.status !== 'archived')

// [{ cycle, label, habits }] for the tab, empty groups left out. Active
// habits come before paused ones; otherwise oldest first (the backend's order).
export function groupHabits(habits, tab) {
  const shown = habits.filter((h) => onTab(h, tab))
  return CYCLES.map((cycle) => ({
    cycle,
    label: CYCLE_LABELS[cycle],
    habits: shown
      .filter((h) => h.cycle === cycle)
      .sort((a, b) => (a.status === 'paused') - (b.status === 'paused')),
  })).filter((group) => group.habits.length > 0)
}

// { done, total } over active habits, for the progress ring.
export function progress(habits) {
  const active = habits.filter((h) => h.status === 'active')
  return { done: active.filter((h) => h.period.done).length, total: active.length }
}
