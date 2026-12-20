// Backend calls for habits (routes: docs/reference/api.md). Each returns the
// habit as the backend sends it, with `period: { start, done, note, streak }`.

import { callBackend } from '../api/backendApi.js'

export const listHabits = (signal) => callBackend('/habits', { signal }).then((data) => data.habits)

export const createHabit = (values) => callBackend('/habits', { method: 'POST', body: values }).then((d) => d.habit)

export const updateHabit = (id, values) =>
  callBackend(`/habits/${id}`, { method: 'PUT', body: values }).then((d) => d.habit)

export const deleteHabit = (id) => callBackend(`/habits/${id}`, { method: 'DELETE' })

export const markDone = (id, note) =>
  callBackend(`/habits/${id}/done`, { method: 'PUT', body: note ? { note } : undefined }).then((d) => d.habit)

export const undoDone = (id) => callBackend(`/habits/${id}/done`, { method: 'DELETE' }).then((d) => d.habit)
