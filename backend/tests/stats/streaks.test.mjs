// Streaks, completion rate and the history grid on the stats page.

import { describe, expect, it } from 'vitest'
import { habitStats } from '../../src/stats/streaks.mjs'
import { createHabit, markDone, request, setNow } from '../helpers/api.mjs'
import { signInAs } from '../helpers/auth.mjs'

const NOW = new Date('2027-01-20T18:00:00Z') // Wednesday Jan 20, UTC
const daily = { cycle: 'daily', createdAt: new Date('2027-01-01T12:00:00Z') }

describe('streaks', () => {
  it("counts days in a row up to yesterday while today isn't done yet", () => {
    const stats = habitStats(daily, ['2027-01-17', '2027-01-18', '2027-01-19'], 'UTC', NOW)
    expect(stats.currentStreak).toBe(3)
  })

  it('includes today once it is done', () => {
    const stats = habitStats(daily, ['2027-01-18', '2027-01-19', '2027-01-20'], 'UTC', NOW)
    expect(stats.currentStreak).toBe(3)
  })

  it('drops to zero after a missed day', () => {
    expect(habitStats(daily, ['2027-01-17', '2027-01-18'], 'UTC', NOW).currentStreak).toBe(0)
  })

  it('remembers the best streak', () => {
    const stats = habitStats(daily, ['2027-01-02', '2027-01-03', '2027-01-04', '2027-01-04', '2027-01-10'], 'UTC', NOW)
    expect(stats.bestStreak).toBe(3)
    expect(stats.total).toBe(4)
  })

  it('counts weekly streaks in weeks', () => {
    const weekly = { cycle: 'weekly', createdAt: daily.createdAt }
    // Weeks of Jan 4 and Jan 11 done; this week (Jan 18) not yet.
    const stats = habitStats(weekly, ['2027-01-06', '2027-01-11'], 'UTC', NOW)
    expect(stats.currentStreak).toBe(2)
  })

  it('shows history from the day the habit was made, with the rate over it', () => {
    const habit = { cycle: 'daily', createdAt: new Date('2027-01-17T12:00:00Z') }
    const stats = habitStats(habit, ['2027-01-17', '2027-01-19'], 'UTC', NOW)

    expect(stats.history).toEqual([
      { start: '2027-01-17', done: true },
      { start: '2027-01-18', done: false },
      { start: '2027-01-19', done: true },
      { start: '2027-01-20', done: false },
    ])
    expect(stats.rate).toBe(0.5)
  })

  it('caps the grid at 30 days', () => {
    expect(habitStats({ ...daily, createdAt: new Date('2026-01-01') }, [], 'UTC', NOW).history).toHaveLength(30)
  })
})

describe('GET /stats', () => {
  it("returns each habit that isn't archived, with its streak", async () => {
    signInAs()
    setNow('2027-01-19T18:00:00Z')
    const water = await createHabit({ title: 'Water' }, 'UTC')
    const old = await createHabit({ title: 'Old' }, 'UTC')
    await markDone(water.id, 'UTC')
    await request({ method: 'PUT', path: `/habits/${old.id}`, body: { status: 'archived' } })
    setNow('2027-01-20T18:00:00Z')

    const res = await request({ path: '/stats' })

    expect(res.status).toBe(200)
    expect(res.body.timezone).toBe('UTC')
    expect(res.body.habits).toHaveLength(1)
    expect(res.body.habits[0]).toMatchObject({ title: 'Water', currentStreak: 1, bestStreak: 1, total: 1, rate: 0.5 })
  })
})
