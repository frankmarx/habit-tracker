import { useCallback, useState } from 'react'
import { useAuth } from '../auth/useAuth.js'
import { useBackendData } from '../hooks/useBackendData.js'
import * as api from './habitsApi.js'

// The overview's habits and every change to them. Marking done updates the
// card at once (optimistic) and rolls back with a message if the backend
// says no, so the tap feels instant.
//   habits, loading, error          the list
//   complete(id, note)
//   undo(id), save(id|null, values), remove(id)
export function useHabits() {
  const { sessionExpired } = useAuth()
  const { data: habits, setData, error, loading } = useBackendData(useCallback((signal) => api.listHabits(signal), []))
  const [actionError, setActionError] = useState('')

  const replace = useCallback((habit) => setData((list) => list.map((h) => (h.id === habit.id ? habit : h))), [setData])

  // Runs a backend change; on failure shows its message and puts `before` back.
  const attempt = useCallback(
    async (task, before) => {
      setActionError('')
      try {
        return await task()
      } catch (err) {
        if (err.status === 401) sessionExpired()
        else setActionError(err.message)
        if (before) setData(before)
        throw err
      }
    },
    [sessionExpired, setData],
  )

  // The caller celebrates first (it has to happen inside the tap); this
  // just saves. Marking a done habit again only updates its note.
  const complete = useCallback(
    async (id, note) => {
      const before = habits
      setData(
        habits.map((h) =>
          h.id === id
            ? {
                ...h,
                period: {
                  ...h.period,
                  done: true,
                  note: note || h.period.note,
                  streak: h.period.done ? h.period.streak : h.period.streak + 1,
                },
              }
            : h,
        ),
      )
      replace(await attempt(() => api.markDone(id, note), before))
    },
    [habits, setData, attempt, replace],
  )

  const undo = useCallback(
    async (id) => {
      const before = habits
      setData(
        habits.map((h) =>
          h.id === id ? { ...h, period: { ...h.period, done: false, note: null, streak: Math.max(0, h.period.streak - 1) } } : h,
        ),
      )
      replace(await attempt(() => api.undoDone(id), before))
    },
    [habits, setData, attempt, replace],
  )

  // id null = create.
  const save = useCallback(
    async (id, values) => {
      const habit = id ? await api.updateHabit(id, values) : await api.createHabit(values)
      setData((list) => (id ? list.map((h) => (h.id === id ? habit : h)) : [...list, habit]))
      return habit
    },
    [setData],
  )

  const remove = useCallback(
    async (id) => {
      await api.deleteHabit(id)
      setData((list) => list.filter((h) => h.id !== id))
    },
    [setData],
  )

  return { habits, loading, error: error || actionError, complete, undo, save, remove }
}
