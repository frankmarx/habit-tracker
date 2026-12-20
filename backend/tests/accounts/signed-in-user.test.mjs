// GET /me and the users row: created on the first request, time zone saved
// from the X-Timezone header.

import { describe, expect, it } from 'vitest'
import { request } from '../helpers/api.mjs'
import { authHeaders, signInAs } from '../helpers/auth.mjs'

const getMe = (timezone) => request({ path: '/me', headers: authHeaders(timezone) })

describe('signed-in user', () => {
  it('needs a signed-in user', async () => {
    expect((await getMe()).status).toBe(401)
  })

  it('creates the account on the first request, in UTC until the app sends a zone', async () => {
    signInAs({ email: 'Gus@Example.com', name: 'Gus' })

    expect((await getMe()).body.user).toEqual({ email: 'gus@example.com', name: 'Gus', timezone: 'UTC' })
  })

  it('saves the time zone the app sends, and keeps it when a call sends none', async () => {
    signInAs()
    await getMe('America/Denver')

    expect((await getMe()).body.user.timezone).toBe('America/Denver')
    expect((await getMe('Europe/Berlin')).body.user.timezone).toBe('Europe/Berlin')
  })

  it('ignores an unknown time zone', async () => {
    signInAs()
    await getMe('America/Denver')

    expect((await getMe('Not/AZone')).body.user.timezone).toBe('America/Denver')
  })
})
