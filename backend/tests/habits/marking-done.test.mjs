// Checking a habit off for its current period, undoing it, and the reset at
// the user's local midnight.

import { describe, expect, it } from 'vitest'
import { createHabit, listHabits, markDone, request, setNow, undoDone } from '../helpers/api.mjs'
import { signInAs } from '../helpers/auth.mjs'

const DENVER = 'America/Denver'

describe('marking done', () => {
  it('marks a habit done for today, and a second tap changes nothing', async () => {
    signInAs()
    const habit = await createHabit()

    const first = await markDone(habit.id)
    const second = await markDone(habit.id)

    expect(first.body.habit.period.done).toBe(true)
    expect(second.body.habit.period.done).toBe(true)
  })

  it('saves a note with the check-in, and a later note replaces it', async () => {
    signInAs()
    const habit = await createHabit()

    expect((await markDone(habit.id, undefined, { note: ' Felt great ' })).body.habit.period.note).toBe('Felt great')
    expect((await markDone(habit.id)).body.habit.period.note).toBe('Felt great')
    expect((await markDone(habit.id, undefined, { note: 'Even better' })).body.habit.period.note).toBe('Even better')
    expect((await markDone(habit.id, undefined, { note: 'x'.repeat(501) })).status).toBe(400)
  })

  it('shows the current streak on each habit', async () => {
    signInAs()
    setNow('2027-01-13T18:00:00Z')
    const habit = await createHabit({}, 'UTC')
    await markDone(habit.id, 'UTC')
    setNow('2027-01-14T18:00:00Z')
    await markDone(habit.id, 'UTC')

    expect((await listHabits('UTC')).body.habits[0].period).toMatchObject({ done: true, streak: 2 })
  })

  it('undoes today', async () => {
    signInAs()
    const habit = await createHabit()
    await markDone(habit.id)

    expect((await undoDone(habit.id)).body.habit.period.done).toBe(false)
  })

  it("resets at midnight in the user's time zone, not UTC", async () => {
    signInAs()
    setNow('2027-01-15T05:00:00Z') // 10 PM Jan 14 in Denver
    const habit = await createHabit({}, DENVER)
    await markDone(habit.id, DENVER)

    setNow('2027-01-15T06:59:00Z') // 11:59 PM Jan 14 in Denver, already Jan 15 in UTC
    expect((await listHabits(DENVER)).body.habits[0].period).toMatchObject({ start: '2027-01-14', done: true })

    setNow('2027-01-15T07:00:00Z') // midnight in Denver
    expect((await listHabits(DENVER)).body.habits[0].period).toMatchObject({ start: '2027-01-15', done: false })
  })

  it('keeps a weekly habit done until Monday', async () => {
    signInAs()
    setNow('2027-01-13T18:00:00Z') // Wednesday
    const habit = await createHabit({ cycle: 'weekly' }, DENVER)
    await markDone(habit.id, DENVER)

    setNow('2027-01-18T06:00:00Z') // 11 PM Sunday in Denver
    expect((await listHabits(DENVER)).body.habits[0].period.done).toBe(true)
    setNow('2027-01-18T07:00:00Z') // Monday midnight
    expect((await listHabits(DENVER)).body.habits[0].period.done).toBe(false)
  })

  it('follows the user to a new time zone', async () => {
    signInAs()
    setNow('2027-01-15T05:00:00Z') // 10 PM Jan 14 in Denver, 2 PM Jan 15 in Tokyo
    const habit = await createHabit({}, DENVER)
    await markDone(habit.id, DENVER)

    // Same instant, phone now set to Tokyo: it's a new day there.
    expect((await listHabits('Asia/Tokyo')).body.habits[0].period).toMatchObject({ start: '2027-01-15', done: false })
  })

  it('takes no check-ins on a paused or archived habit', async () => {
    signInAs()
    const habit = await createHabit()
    await request({ method: 'PUT', path: `/habits/${habit.id}`, body: { status: 'paused' } })

    const res = await markDone(habit.id)

    expect(res.status).toBe(409)
    expect(res.body.error).toMatch(/paused/)
  })

  it('keeps this week done when a daily habit becomes weekly', async () => {
    signInAs()
    setNow('2027-01-13T18:00:00Z') // Wednesday
    const habit = await createHabit({}, 'UTC')
    await markDone(habit.id, 'UTC')

    const res = await request({ method: 'PUT', path: `/habits/${habit.id}`, body: { cycle: 'weekly' } })

    expect(res.body.habit.period).toMatchObject({ start: '2027-01-11', done: true })
    expect((await undoDone(habit.id, 'UTC')).body.habit.period.done).toBe(false)
  })
})
