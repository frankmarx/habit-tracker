// Time zone and period math. Each habit's cycle splits time into periods
// (a day, a Monday-to-Sunday week, a calendar month) in the user's own time
// zone, so habits reset at local midnight. A period is named by its first
// local day as 'YYYY-MM-DD'; that string is habit_events.period_start.
//
// Plain dates are handled as UTC midnights so adding days never crosses a
// daylight saving change. Only localDate() needs the time zone.

const DAY_MS = 86_400_000

// True if Intl knows the IANA name (America/Denver, Europe/Berlin).
export function isValidTimezone(timezone) {
  if (typeof timezone !== 'string' || !timezone) return false
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: timezone })
    return true
  } catch {
    return false
  }
}

// The calendar day an instant falls on in a time zone: 'YYYY-MM-DD'.
export function localDate(instant, timezone) {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(instant)
}

const parse = (day) => new Date(`${day}T00:00:00Z`)
const format = (date) => date.toISOString().slice(0, 10)

export function addDays(day, days) {
  return format(new Date(parse(day).getTime() + days * DAY_MS))
}

function addMonths(day, months) {
  const date = parse(day)
  date.setUTCMonth(date.getUTCMonth() + months, 1)
  return format(date)
}

// The start of the period of `cycle` that contains the local day `day`.
export function periodOf(day, cycle) {
  if (cycle === 'daily') return day
  if (cycle === 'weekly') {
    const weekday = parse(day).getUTCDay() // 0 = Sunday
    return addDays(day, -((weekday + 6) % 7))
  }
  if (cycle === 'monthly') return `${day.slice(0, 7)}-01`
  throw new Error(`Unknown cycle ${cycle}`)
}

// The period start `steps` periods after (or before, if negative) `start`.
export function shiftPeriod(start, cycle, steps) {
  if (cycle === 'daily') return addDays(start, steps)
  if (cycle === 'weekly') return addDays(start, steps * 7)
  if (cycle === 'monthly') return addMonths(start, steps)
  throw new Error(`Unknown cycle ${cycle}`)
}

// The period the user is in right now.
export function currentPeriod(cycle, timezone, now = new Date()) {
  return periodOf(localDate(now, timezone), cycle)
}
