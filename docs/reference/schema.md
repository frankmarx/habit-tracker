# Database schema

Every table. Source of truth: `backend/src/db/schema.mjs`; migrations in
`backend/drizzle/`. [Diagram](schema.html).

## users

One row per Cognito account, created on its first request.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid | primary key |
| `cognito_sub` | text | unique, the token's `sub` |
| `email` | text | lowercased, from the token |
| `name` | text | from the token, may be null |
| `timezone` | text | IANA name the app last sent, default `UTC` |
| `created_at`, `updated_at` | timestamptz | |

## habits

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid | primary key |
| `user_id` | uuid | → `users.id`, delete cascades; indexed |
| `title` | text | up to 80 characters |
| `description` | text | default `''`, up to 500 |
| `icon` | text | an icon name from `habitOptions.mjs` |
| `cycle` | enum `habit_cycle` | `daily`, `weekly`, `monthly` |
| `status` | enum `habit_status` | `active`, `paused`, `archived` |
| `created_at` | timestamptz | create date |
| `updated_at` | timestamptz | modified date, set on every edit |

## habit_events

One row per completion.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid | primary key |
| `habit_id` | uuid | → `habits.id`, delete cascades |
| `period_start` | date | first local day of the period it counts for (day, Monday, or 1st) |
| `completed_at` | timestamptz | the moment, in UTC |
| `note` | text | optional, up to 500 |

Unique index on (`habit_id`, `period_start`): one completion per period.
