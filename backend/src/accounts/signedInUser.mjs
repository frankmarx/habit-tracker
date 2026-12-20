// The signed-in caller for every app route: checks the Cognito token
// (accounts/auth.mjs) and finds or creates their row in `users`.
//
// The app sends the phone's time zone on every call as "X-Timezone:
// America/Denver". When it differs from the saved one (first visit, travel,
// daylight saving rules changing zones), the row is updated before the
// route runs, so periods are always worked out in the zone the user is in.
// An unknown name is ignored and the saved zone kept.
// Returns { user } or { error } to send as the response.

import { verifyRequest } from './auth.mjs'
import { upsertUser } from './users.mjs'
import { isValidTimezone } from '../habits/periods.mjs'

export async function signedInUser(headers) {
  const { claims, error } = await verifyRequest(headers)
  if (error) return { error }

  const sentZone = headers?.['x-timezone']
  const user = await upsertUser({
    sub: claims.sub,
    email: claims.email,
    name: claims.name,
    timezone: isValidTimezone(sentZone) ? sentZone : undefined,
  })
  return { user }
}
