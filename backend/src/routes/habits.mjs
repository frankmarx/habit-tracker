// The habit routes (all signed in, all scoped to the caller):
//   GET    /habits                every habit with this period's done flag
//   POST   /habits                create one
//   GET    /habits/:id            one habit
//   PUT    /habits/:id            edit any of title, description, icon, cycle, status
//   DELETE /habits/:id            delete it and its history
//   PUT    /habits/:id/done       mark done for the current period, optional { note }
//   DELETE /habits/:id/done       undo that
// Shapes: docs/reference/api.md.

import { signedInUser } from '../accounts/signedInUser.mjs'
import { setDone } from '../habits/completions.mjs'
import { checkHabitInput } from '../habits/habitInput.mjs'
import { createHabit, deleteHabit, getHabit, listHabits, updateHabit } from '../habits/habits.mjs'
import { parseBody } from '../lib/requestBody.mjs'
import { NOTE_MAX } from '../habits/habitOptions.mjs'

const notFound = { statusCode: 404, body: { error: 'Habit not found' } }

export async function handleListHabits({ headers }) {
  const { user, error } = await signedInUser(headers)
  if (error) return error
  return { statusCode: 200, body: { habits: await listHabits(user) } }
}

export async function handleCreateHabit({ headers, rawBody }) {
  const { user, error } = await signedInUser(headers)
  if (error) return error
  const { body, error: bodyError } = parseBody(rawBody)
  if (bodyError) return bodyError
  const { values, error: inputError } = checkHabitInput(body)
  if (inputError) return { statusCode: 400, body: { error: inputError } }
  return { statusCode: 201, body: { habit: await createHabit(user, values) } }
}

export async function handleGetHabit({ headers, habitId }) {
  const { user, error } = await signedInUser(headers)
  if (error) return error
  const habit = await getHabit(user, habitId)
  return habit ? { statusCode: 200, body: { habit } } : notFound
}

export async function handleUpdateHabit({ headers, habitId, rawBody }) {
  const { user, error } = await signedInUser(headers)
  if (error) return error
  const { body, error: bodyError } = parseBody(rawBody)
  if (bodyError) return bodyError
  const { values, error: inputError } = checkHabitInput(body, { partial: true })
  if (inputError) return { statusCode: 400, body: { error: inputError } }
  const habit = await updateHabit(user, habitId, values)
  return habit ? { statusCode: 200, body: { habit } } : notFound
}

export async function handleDeleteHabit({ headers, habitId }) {
  const { user, error } = await signedInUser(headers)
  if (error) return error
  return (await deleteHabit(user, habitId)) ? { statusCode: 204, body: null } : notFound
}

export async function handleSetDone({ headers, habitId, done, rawBody }) {
  const { user, error } = await signedInUser(headers)
  if (error) return error
  const { body, error: bodyError } = parseBody(rawBody)
  if (bodyError) return bodyError
  const note = typeof body.note === 'string' ? body.note.trim() : ''
  if (note.length > NOTE_MAX) return { statusCode: 400, body: { error: `Keep the note under ${NOTE_MAX} characters` } }
  const result = await setDone(user, habitId, done, { note: note || null })
  return result.error ?? { statusCode: 200, body: { habit: result.habit } }
}
