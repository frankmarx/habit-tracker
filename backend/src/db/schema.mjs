// Postgres (Neon) tables. This file is the source of truth for the schema:
// change it, then run `make db-generate` to write a migration into drizzle/,
// and `make db-migrate-local` / `make db-migrate-prod` to apply it.
// Tables and how time zones work: docs/reference/schema.md.
//
// Sign-in stays in Cognito; users.cognito_sub links an account to it.

import { date, index, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core'
import { CYCLES, STATUSES } from '../habits/habitOptions.mjs'

const timestamps = () => ({
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
})

export const habitCycle = pgEnum('habit_cycle', CYCLES)
export const habitStatus = pgEnum('habit_status', STATUSES)

// One row per Cognito account, created on the user's first request.
// timezone is the IANA name the app last sent (America/Denver); every
// "today / this week / this month" is worked out in it.
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  cognitoSub: text('cognito_sub').notNull().unique(),
  email: text('email').notNull(), // lowercased
  name: text('name'),
  timezone: text('timezone').notNull().default('UTC'),
  ...timestamps(),
})

export const habits = pgTable(
  'habits',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    description: text('description').notNull().default(''),
    icon: text('icon').notNull(),
    cycle: habitCycle('cycle').notNull().default('daily'),
    status: habitStatus('status').notNull().default('active'),
    ...timestamps(),
  },
  (table) => [index('habits_user_id_idx').on(table.userId)],
)

// One row each time a habit is completed. period_start is the first local
// day of the period it counts for (that day, that week's Monday, or the 1st
// of the month), in the user's time zone at the time. One completion per
// period: the unique index makes a second tap a no-op (it only updates
// the note).
export const habitEvents = pgTable(
  'habit_events',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    habitId: uuid('habit_id')
      .notNull()
      .references(() => habits.id, { onDelete: 'cascade' }),
    periodStart: date('period_start').notNull(), // 'YYYY-MM-DD'
    completedAt: timestamp('completed_at', { withTimezone: true }).notNull().defaultNow(),
    note: text('note'), // optional, added from the "Add note" popup
  },
  (table) => [uniqueIndex('habit_events_habit_period_idx').on(table.habitId, table.periodStart)],
)
