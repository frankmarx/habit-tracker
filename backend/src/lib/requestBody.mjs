// Parses a JSON request body. Returns { body } or { error } to send as the
// response (400), so route handlers stay one line for it.

export function parseBody(rawBody) {
  if (!rawBody) return { body: {} }
  try {
    const body = JSON.parse(rawBody)
    if (body === null || typeof body !== 'object' || Array.isArray(body)) throw new Error('not an object')
    return { body }
  } catch {
    return { error: { statusCode: 400, body: { error: 'Send a JSON object' } } }
  }
}
