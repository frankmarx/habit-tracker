// Creating, listing, editing and deleting habits, and keeping each user's
// habits to themselves.

import { describe, expect, it } from 'vitest'
import { createHabit, newHabit, request } from '../helpers/api.mjs'
import { signInAs } from '../helpers/auth.mjs'

describe('habits', () => {
  it('needs a signed-in user', async () => {
    expect((await request({ path: '/habits' })).status).toBe(401)
    expect((await request({ method: 'POST', path: '/habits', body: newHabit() })).status).toBe(401)
  })

  it('creates a habit with every field, active and not done yet', async () => {
    signInAs()
    const res = await request({
      method: 'POST',
      path: '/habits',
      body: newHabit({ title: '  Practice drums ', description: '20 minutes', icon: 'drums', cycle: 'weekly' }),
    })

    expect(res.status).toBe(201)
    expect(res.body.habit).toMatchObject({
      title: 'Practice drums',
      description: '20 minutes',
      icon: 'drums',
      cycle: 'weekly',
      status: 'active',
      period: { done: false },
    })
    expect(res.body.habit.createdAt).toBeTruthy()
    expect(res.body.habit.updatedAt).toBeTruthy()
  })

  it('refuses a habit without a title, with an unknown icon or cycle', async () => {
    signInAs()
    const post = (body) => request({ method: 'POST', path: '/habits', body })
    expect((await post(newHabit({ title: ' ' }))).body.error).toBe('Give the habit a title')
    expect((await post(newHabit({ icon: 'dinosaur' }))).status).toBe(400)
    expect((await post(newHabit({ cycle: 'hourly' }))).status).toBe(400)
    expect((await post('not json')).status).toBe(400)
  })

  it('edits any field and moves the modified date', async () => {
    signInAs()
    const habit = await createHabit()
    await new Promise((resolve) => setTimeout(resolve, 5))

    const res = await request({ method: 'PUT', path: `/habits/${habit.id}`, body: { title: 'Water', status: 'paused' } })

    expect(res.status).toBe(200)
    expect(res.body.habit).toMatchObject({ title: 'Water', status: 'paused', icon: 'water' })
    expect(res.body.habit.updatedAt > habit.updatedAt).toBe(true)
    expect(res.body.habit.createdAt).toBe(habit.createdAt)
  })

  it('lists every habit, archived ones included', async () => {
    signInAs()
    const kept = await createHabit({ title: 'Read' })
    const archived = await createHabit({ title: 'Old' })
    await request({ method: 'PUT', path: `/habits/${archived.id}`, body: { status: 'archived' } })

    const { body } = await request({ path: '/habits' })

    expect(body.habits.map((h) => [h.id, h.status])).toEqual([
      [kept.id, 'active'],
      [archived.id, 'archived'],
    ])
  })

  it('deletes a habit', async () => {
    signInAs()
    const habit = await createHabit()

    expect((await request({ method: 'DELETE', path: `/habits/${habit.id}` })).status).toBe(204)
    expect((await request({ path: `/habits/${habit.id}` })).status).toBe(404)
  })

  it("never shows or changes someone else's habit", async () => {
    signInAs({ sub: 'owner' })
    const habit = await createHabit()
    signInAs({ sub: 'someone-else', email: 'else@example.com' })

    expect((await request({ path: '/habits' })).body.habits).toEqual([])
    expect((await request({ path: `/habits/${habit.id}` })).status).toBe(404)
    expect((await request({ method: 'PUT', path: `/habits/${habit.id}`, body: { title: 'Mine' } })).status).toBe(404)
    expect((await request({ method: 'PUT', path: `/habits/${habit.id}/done` })).status).toBe(404)
    expect((await request({ method: 'DELETE', path: `/habits/${habit.id}` })).status).toBe(404)
  })

  it('answers 404 for an id that is not a uuid', async () => {
    signInAs()
    expect((await request({ path: '/habits/nope' })).status).toBe(404)
  })
})
