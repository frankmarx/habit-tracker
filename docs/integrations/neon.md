# Neon

Postgres for users, habits and check-ins. Tables:
[reference/schema.md](../reference/schema.md). Creating the project:
[gus-setup.md, Neon](../gus-setup.md#1-neon-database). Commands:
[development.md, Database](../development.md#database).

## Branches

| Branch | Used by | `DB_URL` in |
| --- | --- | --- |
| `production` | the Lambda (your real habits) | `prod/habit-tracker` |
| `local` | the backend on your Mac (test data) | `local/habit-tracker` |

The `local` branch isn't a deployed environment; it just keeps test taps
out of your real streaks.

Tests use PGlite in memory instead ([testing.md](../testing.md)).

- Use the **pooled** connection string (host contains `-pooler`), with
  `?sslmode=require`. The backend upgrades it to `verify-full`.
- Each Lambda keeps a pool of at most 2 connections; the pooler handles the
  rest.
- Neon's free plan suspends a branch after a few idle minutes; the first
  request after that takes about a second longer.
