// Period math: which day, week or month "now" is in a user's own time zone.

import { describe, expect, it } from 'vitest'
import { currentPeriod, isValidTimezone, periodOf, shiftPeriod } from '../../src/habits/periods.mjs'

describe('periods', () => {
  it('uses the local calendar day, not the UTC one', () => {
    // 11:30 PM in Denver on Jan 14 is already Jan 15 in UTC.
    const now = new Date('2027-01-15T06:30:00Z')
    expect(currentPeriod('daily', 'America/Denver', now)).toBe('2027-01-14')
    expect(currentPeriod('daily', 'UTC', now)).toBe('2027-01-15')
    expect(currentPeriod('daily', 'Asia/Tokyo', now)).toBe('2027-01-15')
  })

  it('starts weeks on Monday', () => {
    expect(periodOf('2027-01-17', 'weekly')).toBe('2027-01-11') // Sunday
    expect(periodOf('2027-01-11', 'weekly')).toBe('2027-01-11') // Monday
    expect(periodOf('2027-01-13', 'weekly')).toBe('2027-01-11') // Wednesday
  })

  it('starts months on the 1st', () => {
    expect(periodOf('2027-02-28', 'monthly')).toBe('2027-02-01')
  })

  it('steps between periods across month, year and daylight saving changes', () => {
    expect(shiftPeriod('2027-03-14', 'daily', -1)).toBe('2027-03-13') // US DST starts
    expect(shiftPeriod('2027-01-04', 'weekly', -1)).toBe('2026-12-28')
    expect(shiftPeriod('2027-01-01', 'monthly', -1)).toBe('2026-12-01')
    expect(shiftPeriod('2027-01-31', 'daily', 1)).toBe('2027-02-01')
  })

  it('knows real time zone names only', () => {
    expect(isValidTimezone('America/Denver')).toBe(true)
    expect(isValidTimezone('Mars/Base')).toBe(false)
    expect(isValidTimezone('')).toBe(false)
  })
})
