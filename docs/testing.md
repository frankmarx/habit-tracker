# Testing

The backend has automated tests; the app has none (check it by hand at
phone size, [development.md, Checks](development.md#checks)).

```
cd backend && npm test        # once
cd backend && npm run test:watch
```

## How they work

- Vitest, tests in `backend/tests/<feature>/`, named after the behavior.
- Every request goes through the real router (`tests/helpers/api.mjs`
  `request()`), the same path as Lambda and `server.mjs`.
- `tests/setup.mjs` swaps everything outside the process for fakes, so no
  test can touch AWS or Neon:
  - Secrets Manager: a fake secret; `readSecret` throws.
  - Database: PGlite, an in-memory Postgres built from `drizzle/`, emptied
    before each test. So a test also proves the migrations match the code.
  - Cognito: whoever `signInAs()` says (`tests/helpers/auth.mjs`).
- Time: `setNow(iso)` (`helpers/api.mjs`) freezes the clock, to test
  midnight resets, weeks and time zones. Pass a time zone to the helpers
  to send `X-Timezone`.

## What's covered

| File | Covers |
| --- | --- |
| `habits/periods.test.mjs` | Local day vs UTC, Monday weeks, months, daylight saving, time zone names |
| `habits/create-and-edit.test.mjs` | Create, validate, edit (modified date moves), list, delete, one user can't see or change another's habit |
| `habits/marking-done.test.mjs` | Done, second tap, note, undo, streak on the card, reset at local midnight, weekly reset on Monday, travel to another zone, paused habits, cycle changes |
| `accounts/signed-in-user.test.mjs` | 401 without sign-in, user row created, time zone saved from `X-Timezone`, bad zone ignored |
| `stats/streaks.test.mjs` | Current and best streaks, weekly streaks, history and rate, `GET /stats` |
