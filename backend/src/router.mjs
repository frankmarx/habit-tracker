// Sends each request to its route. Every route needs a signed-in user
// (Cognito ID token as "Authorization: Bearer <token>"):
//   GET  /me                        name, email, saved time zone
//   GET  /habits, POST /habits      list, create
//   GET|PUT|DELETE /habits/:id      read, edit, delete
//   PUT|DELETE /habits/:id/done     mark done (optional note) / undo for the current period
//   GET  /stats                     streaks, rates, history
// Request and answer shapes: docs/reference/api.md.
//
// CORS lives here and only here (template.yaml has no Cors block on purpose;
// two sets of headers make browsers reject the response). Allowed origins
// are allowedOrigins in config/config.mjs.

import config from './config/config.mjs'
import { handleGetMe } from './routes/me.mjs'
import {
  handleCreateHabit,
  handleDeleteHabit,
  handleGetHabit,
  handleListHabits,
  handleSetDone,
  handleUpdateHabit,
} from './routes/habits.mjs'
import { handleGetStats } from './routes/stats.mjs'

const CORS_ALLOW_METHODS = 'GET, POST, PUT, DELETE, OPTIONS'
const CORS_ALLOW_HEADERS = 'Content-Type, Authorization, X-Timezone'

function corsHeaders(headers) {
  const origin = headers?.origin
  const allowed = (config.allowedOrigins ?? []).filter(Boolean)
  if (!origin || !allowed.includes(origin)) return { Vary: 'Origin' }
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': CORS_ALLOW_METHODS,
    'Access-Control-Allow-Headers': CORS_ALLOW_HEADERS,
    'Access-Control-Max-Age': '600',
    Vary: 'Origin',
  }
}

// One line per request (terminal locally, CloudWatch on Lambda), with the
// error message when the response is an error, and the stack for crashes.
function logRequest(method, path, statusCode, error, stack) {
  const line = JSON.stringify({ request: `${method} ${path}`, status: statusCode, error, stack })
  if (statusCode >= 400) console.error(line)
  else console.log(line)
}

// What the app sees for a 500. The real error stays in CloudWatch.
const serverError = { error: 'Something went wrong on our end. Please try again.' }

function respond(cors, statusCode, body) {
  if (body === null || body === undefined) return { statusCode, headers: cors, body: '' }
  return { statusCode, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
}

function route({ method, path, headers, rawBody }) {
  // /habits/<id> or /habits/<id>/done
  const [, habitId, action] = path.match(/^\/habits\/([^/]+)(?:\/([a-z]+))?$/) ?? []

  if (method === 'GET' && path === '/me') return handleGetMe({ headers })
  if (method === 'GET' && path === '/stats') return handleGetStats({ headers })
  if (path === '/habits') {
    if (method === 'GET') return handleListHabits({ headers })
    if (method === 'POST') return handleCreateHabit({ headers, rawBody })
  }
  if (habitId && !action) {
    if (method === 'GET') return handleGetHabit({ headers, habitId })
    if (method === 'PUT') return handleUpdateHabit({ headers, habitId, rawBody })
    if (method === 'DELETE') return handleDeleteHabit({ headers, habitId })
  }
  if (habitId && action === 'done') {
    if (method === 'PUT') return handleSetDone({ headers, habitId, done: true, rawBody })
    if (method === 'DELETE') return handleSetDone({ headers, habitId, done: false })
  }
  return { statusCode: 404, body: { error: 'Not found' } }
}

export async function handleRequest({ method, path, headers, rawBody }) {
  const cors = corsHeaders(headers)
  if (method === 'OPTIONS') return { statusCode: 204, headers: cors, body: '' }

  try {
    const result = await route({ method, path, headers, rawBody })
    logRequest(method, path, result.statusCode, result.body?.error)
    return respond(cors, result.statusCode, result.statusCode === 500 ? serverError : result.body)
  } catch (error) {
    logRequest(method, path, 500, error.message, error.stack)
    return respond(cors, 500, serverError)
  }
}
