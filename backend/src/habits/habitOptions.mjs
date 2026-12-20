// The choices a habit can have. The backend checks every save against these,
// and the app imports this same file (through Vite) for its pickers, so a new
// cycle or icon is added here once. The cycle and status lists must match the
// enums in db/schema.mjs (a new value there needs a migration).

export const CYCLES = ['daily', 'weekly', 'monthly']
export const STATUSES = ['active', 'paused', 'archived']

export const CYCLE_LABELS = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' }
export const STATUS_LABELS = { active: 'Active', paused: 'Paused', archived: 'Archived' }

// Icon names. The app draws each one (src/habits/habitIcons.js); the
// backend only checks the name is on this list.
export const ICONS = [
  'check', 'water', 'run', 'bike', 'swim', 'meditate', 'strength', 'sleep',
  'read', 'write', 'learn', 'code', 'music', 'guitar', 'drums', 'listen',
  'eat-well', 'fruit', 'coffee', 'no-smoking', 'meds', 'tidy', 'grow', 'outdoors',
  'save', 'call', 'no-phone', 'morning', 'love', 'pet', 'create', 'star',
]

export const TITLE_MAX = 80
export const DESCRIPTION_MAX = 500
export const NOTE_MAX = 500
