// Checks a habit from the app before it's saved. Returns { values } with
// only the allowed fields, trimmed, or { error } with a message for the
// user. partial: true (edits) lets fields be left out; creating needs a
// title, icon and cycle.

import { CYCLES, DESCRIPTION_MAX, ICONS, STATUSES, TITLE_MAX } from './habitOptions.mjs'

export function checkHabitInput(input, { partial = false } = {}) {
  const values = {}
  const has = (key) => input[key] !== undefined

  if (has('title') || !partial) {
    const title = typeof input.title === 'string' ? input.title.trim() : ''
    if (!title) return { error: 'Give the habit a title' }
    if (title.length > TITLE_MAX) return { error: `Keep the title under ${TITLE_MAX} characters` }
    values.title = title
  }
  if (has('description')) {
    if (typeof input.description !== 'string') return { error: 'Description must be text' }
    const description = input.description.trim()
    if (description.length > DESCRIPTION_MAX) {
      return { error: `Keep the description under ${DESCRIPTION_MAX} characters` }
    }
    values.description = description
  }
  if (has('icon') || !partial) {
    if (!ICONS.includes(input.icon)) return { error: 'Pick an icon from the list' }
    values.icon = input.icon
  }
  if (has('cycle') || !partial) {
    if (!CYCLES.includes(input.cycle)) return { error: `Cycle must be one of: ${CYCLES.join(', ')}` }
    values.cycle = input.cycle
  }
  if (has('status')) {
    if (!STATUSES.includes(input.status)) return { error: `Status must be one of: ${STATUSES.join(', ')}` }
    values.status = input.status
  }
  if (partial && Object.keys(values).length === 0) return { error: 'Nothing to change' }
  return { values }
}
