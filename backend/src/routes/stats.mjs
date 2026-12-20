// GET /stats: streaks, completion rate and history for each habit that isn't
// archived (stats/stats.mjs).

import { signedInUser } from '../accounts/signedInUser.mjs'
import { userStats } from '../stats/stats.mjs'

export async function handleGetStats({ headers }) {
  const { user, error } = await signedInUser(headers)
  if (error) return error
  return { statusCode: 200, body: { timezone: user.timezone, ...(await userStats(user)) } }
}
