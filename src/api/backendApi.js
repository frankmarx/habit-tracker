// Every call to the backend goes through here: JSON in, JSON out, with the
// signed-in user's Cognito ID token and the phone's time zone (the backend
// saves it, so habits reset at local midnight wherever the user is).
// Throws an Error with the backend's message and `status` (0 = no answer).

import appConfig from '../config/appConfig.js'
import { getIdToken } from '../auth/cognito.js'

const timezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone

export async function callBackend(path, { method = 'GET', body, signal } = {}) {
  const token = await getIdToken()
  if (!token) throw Object.assign(new Error('Your session has expired. Please sign in again.'), { status: 401 })

  const headers = { Authorization: `Bearer ${token}`, 'X-Timezone': timezone() }
  if (body) headers['Content-Type'] = 'application/json'

  let response
  try {
    response = await fetch(`${appConfig.backendUrl}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw Object.assign(new Error("Couldn't reach the server. Check your connection."), { status: 0 })
  }
  if (response.status === 204) return null
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw Object.assign(new Error(data.error ?? `Error ${response.status}`), { status: response.status })
  return data
}
