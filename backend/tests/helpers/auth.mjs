// Stands in for accounts/auth.mjs (Cognito token check). Tests pick who is
// signed in; by default nobody is.

let claims = null

export function signInAs({ sub = 'cognito-sub-1', email = 'gus@example.com', name = 'Gus' } = {}) {
  claims = { sub, email, email_verified: true, name }
  return claims
}

export function signOut() {
  claims = null
}

export async function verifyRequest() {
  if (!claims) return { error: { statusCode: 401, body: { error: 'Not signed in' } } }
  return { claims }
}

// What the app sends on every call. Pass a time zone to send X-Timezone.
export const authHeaders = (timezone) => ({
  authorization: 'Bearer test-token',
  ...(timezone ? { 'x-timezone': timezone } : {}),
})
