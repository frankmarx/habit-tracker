# Change checklists

Every file to touch for common changes. Follow the list; skipping a line
is how docs and code drift apart.

## Schema change

1. `backend/src/db/schema.mjs`
2. `cd backend && make db-generate`; commit the new `drizzle/` files.
3. Code that reads or writes the column (`backend/src/<feature>/`).
4. Tests in `backend/tests/<feature>/`; `npm test` runs every migration on
   PGlite.
5. `docs/reference/schema.md` and `schema.html` (the `tables` data).
6. `docs/reference/api.md` if an answer changes.
7. Tell Gus: `make db-migrate` before `make deploy` (one database, so the
   migration must work with the code that's live).

## New backend route

1. Handler in `backend/src/routes/<area>.mjs` (parse, check, call,
   respond), logic in `backend/src/<feature>/`.
2. Dispatch and the route list comment in `backend/src/router.mjs`; add the
   method to `CORS_ALLOW_METHODS` if it's new.
3. Tests in `backend/tests/<feature>/`.
4. The call in the app's `src/<feature>/<feature>Api.js`.
5. `docs/reference/api.md`.

## New habit option (cycle, status, icon)

1. `backend/src/habits/habitOptions.mjs` (the app picks it up). A new icon
   also needs its line icon and color in `src/habits/habitIcons.js`.
2. A new cycle or status is also a Postgres enum value: schema change
   above. A new cycle also needs `periodOf` and `shiftPeriod` in
   `backend/src/habits/periods.mjs`, `HISTORY_LENGTH` in
   `backend/src/stats/streaks.mjs`, `UNITS` in `src/rewards/milestones.js`
   and `SPANS` in `src/stats/HistoryGrid.jsx`, plus tests.
3. Deploy both: merge to `main` (Amplify) and `make deploy` (SAM).
