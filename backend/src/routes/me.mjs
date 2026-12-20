// GET /me: the signed-in user's name, email and saved time zone (the app
// shows the zone on the stats page so a wrong one is easy to spot).

import { signedInUser } from '../accounts/signedInUser.mjs'

export async function handleGetMe({ headers }) {
  const { user, error } = await signedInUser(headers)
  if (error) return error
  return { statusCode: 200, body: { user: { email: user.email, name: user.name, timezone: user.timezone } } }
}
