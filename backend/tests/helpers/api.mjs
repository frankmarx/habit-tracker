// Calls the backend the way Lambda and server.mjs do: through handleRequest
// in src/router.mjs. Returns { status, headers, body } with the JSON body
// parsed. Also shortcuts for the habit routes and a fake clock.

import { vi } from 'vitest'
import { handleRequest } from '../../src/router.mjs'
import { authHeaders } from './auth.mjs'

export async function request({ method = 'GET', path, headers = authHeaders(), body }) {
  const res = await handleRequest({
    method,
    path,
    headers,
    rawBody: typeof body === 'string' ? body : body === undefined ? '' : JSON.stringify(body),
  })
  return { status: res.statusCode, headers: res.headers, body: res.body ? JSON.parse(res.body) : null }
}

export const newHabit = (overrides = {}) => ({ title: 'Drink water', icon: 'water', cycle: 'daily', ...overrides })

// Creates a habit as the signed-in user and returns it.
export async function createHabit(overrides, timezone) {
  const res = await request({ method: 'POST', path: '/habits', headers: authHeaders(timezone), body: newHabit(overrides) })
  if (res.status !== 201) throw new Error(`createHabit: ${res.status} ${JSON.stringify(res.body)}`)
  return res.body.habit
}

export const markDone = (id, timezone, body) =>
  request({ method: 'PUT', path: `/habits/${id}/done`, headers: authHeaders(timezone), body })
export const undoDone = (id, timezone) => request({ method: 'DELETE', path: `/habits/${id}/done`, headers: authHeaders(timezone) })
export const listHabits = (timezone) => request({ path: '/habits', headers: authHeaders(timezone) })

// Freezes "now" at an ISO instant (only Date; PGlite's timers keep running).
export function setNow(iso) {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(iso))
}
