# CLAUDE.md

Habit Tracker is Gus's personal habit app, used from his phone's home screen.
Each user makes habits (daily, weekly or monthly), taps a card to mark one
done for the current period, and sees streaks on a stats page. Habits reset
at midnight in the user's own time zone. Gus creates every account in
Cognito; there is no sign-up.

## Docs

Each doc has one reader and one job. Read only the doc for the task;
`README.md` lists them all.

| Task | Read |
| --- | --- |
| Setup, running, config and secrets, database commands, deploying | `docs/development.md` |
| Writing or running tests | `docs/testing.md` |
| An outside service's settings (Amplify, Lambda, Secrets Manager, Cognito, Neon) | `docs/integrations/<service>.md` |
| Gus's one-time console setup | `docs/gus-setup.md` |
| Completing a habit, periods, time zones, streaks | `docs/flows/completing-a-habit.md` |
| Sign-in, new-password step, sessions | `docs/flows/sign-in.md` |
| Home screen install, icons, safe areas | `docs/flows/home-screen-app.md` |
| A route or table | `docs/reference/` (`api.md`, `schema.md`) |
| Schema change, new route, new habit option | `docs/reference/change-checklists.md` (follow it) |
| What the app is for, the reward design | `docs/business/product.md` |

- Where things go: `integrations/` = how a service is set up; `flows/` = a
  process start to finish (what, then which file); `reference/` = lookup
  tables, every item of one kind; `business/` = what the app is and why,
  for people, not code. Each fact has one home; other docs link to it.
- A diagram sits next to its doc as `.html` (no images); update it when its
  flow or tables change.
- Fix a doc in the same PR as the change that makes it wrong, including the
  `README.md` docs table and tree when files move.
- Only `README.md` and `CLAUDE.md` live in the root; everything else in
  `docs/`. `development.md` is detailed; the rest short and plain. Delete
  outdated info rather than annotating it.

## Branches and PRs

- One environment: `main` is production (Amplify deploys every push). There
  is no deployed dev environment; try changes locally. PRs target `main` and
  are squash-merged.
- Gus reviews by checking out the branch and leaving `// REVIEW` comments.
  Always tell him the branch name and how to fetch it
  (`git fetch origin <branch> && git checkout <branch>`). Work through every
  `// REVIEW` comment and remove it once handled.
- Gus deletes merged branches. After a merge, tell him if it needs a manual
  step (migration, deploy, console setting).
- GitHub issues: set Issue Type (Task, Bug, Feature), no labels, assign
  `frankmarx`.

## Priorities (use these to judge changes)

- Simple to use: one tap to the choice, one more to finish. No setup the
  user has to think about (time zone is automatic).
- Completing a habit must feel rewarding (`docs/business/product.md`).
  Keep the burst, buzz, chime and Undo toast working on every completion
  path.
- Low maintenance and cheap to run: one Lambda, one database, no extra
  services unless they clearly earn their keep.

## Commands

```
npm run dev | build | lint | preview      # app, http://localhost:5173
cd backend && npm run dev                 # backend, http://localhost:8788
cd backend && npm test                    # Vitest + PGlite (docs/testing.md)
cd backend && make deploy
cd backend && make db-generate | db-status | db-migrate
```

Check work with `npm run lint`, `npm run build` and `npm test` in
`backend/`. Add or update backend tests (`backend/tests/<feature>/`, named
after the behavior) with any backend change. They never touch AWS or Neon.
The app has no automated tests; click through what you changed at phone
size.

## Stack

- React 19 + Vite + React Router 7, plain JavaScript (no TypeScript). The
  overview loads with the app; sign-in and stats are lazy-loaded
  (`src/App.jsx`). Icons are `lucide-react` line icons; light mode only.
- Plain `.css` next to the component that imports it; `src/styles/base.css`
  loads first. No CSS framework. No inline `style={{}}` except CSS custom
  properties for computed values (burst dots, habit icon colors).
- Cognito is called straight from the page with `fetch`
  (`src/auth/cognito.js`); no Amplify library, no AWS SDK in the app.
- Backend: one Lambda (`habit-tracker`) behind a Function URL, deployed with SAM. `backend/server.mjs` runs the
  same router locally with plain node. Neon Postgres via Drizzle.
- Hosting: Amplify, `main` branch only (default `amplifyapp.com` domain,
  no custom domain).
- Config: no `.env` files, no env vars we set. Non-secret settings in
  checked-in config files; `DB_URL` in AWS Secrets Manager
  (`docs/development.md`, "Config and secrets").

## Code

Gus likes clean, modular code and clarity over fewer files.

- Organize by feature, not catch-all folders. App: `src/auth/`,
  `src/habits/`, `src/stats/`, `src/rewards/`, `src/settings/`; shared pieces in
  `src/components/` (`forms/`, `modals/`, `layout/`) and `src/hooks/`.
  Backend: `backend/src/accounts/`, `habits/`, `stats/`.
- Reuse before writing new markup: every popup is built on
  `components/modals/Modal.jsx`; forms use `components/forms/`; backend
  calls go through `src/api/backendApi.js` (`callBackend`), page data
  through `hooks/useBackendData.js`.
- Pages stay thin: route state and wiring. Move a section into its own
  component once a page passes ~150 lines or markup repeats.
- HTTP handlers in `backend/src/routes/` stay thin: parse, check, call the
  feature, respond. Every query is scoped to the signed-in user.
- Habit choices (cycles, statuses, icons, length limits) live once in
  `backend/src/habits/habitOptions.mjs`; the app imports the same file.
- One component per file, with a short header comment. Delete dead code
  and unused CSS.

## Time rules

- Never compute "today" in UTC or on the server's clock alone. Periods come
  from `backend/src/habits/periods.mjs` using the user's saved time zone,
  which the app sends as `X-Timezone` on every call.
- `habit_events.period_start` is a local date string (`YYYY-MM-DD`), the
  first day of the period. Weeks start Monday.

## Backend rules

- CORS lives only in `backend/src/router.mjs`, never on the Function URL.
- Secrets live only in AWS Secrets Manager. Everything in `src/` and
  `backend/src/config/shared.mjs` ships to the browser.
- Never hand-edit an applied migration. Migrate before deploying code that
  needs it.
- Local runs use the production database (Gus's choice): never run
  destructive SQL or test data against it; tests use PGlite.
- When a change needs an AWS console or Neon step, spell it out for Gus.
