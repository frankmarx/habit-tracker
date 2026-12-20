# Habit Tracker

A simple habit tracker that lives on your phone's home screen. You make a
habit (title, description, icon, and whether it repeats daily, weekly or
monthly), then tap its card each time you do it. Cards turn green and
everything resets at midnight wherever you are
([how periods work](docs/flows/completing-a-habit.md)). A stats page shows
streaks, completion rate and recent history.

The app is a single-page React app hosted on AWS Amplify and added to the
home screen like an app ([home screen](docs/flows/home-screen-app.md)).
The backend is one AWS Lambda, deployed with SAM, that stores habits in a
Postgres database (Neon). Accounts are in Amazon Cognito; Gus creates them,
so there is no sign-up ([sign-in](docs/flows/sign-in.md),
[development](docs/development.md)).

## Docs

Each doc has one reader and one job. Folders group them by job.

| Doc | What's in it |
| --- | --- |
| [Gus Setup](docs/gus-setup.md) | One-time setup in the AWS console, Neon and Amplify, in order |
| [Development](docs/development.md) | Setup, running locally, config and secrets, database, checks, deploying |
| [Testing](docs/testing.md) | What the backend tests cover and how they work |
| **[integrations/](docs/integrations/)** | **How each outside service is set up** |
| [AWS](docs/integrations/aws.md) | Amplify, Lambda (SAM), Secrets Manager |
| [Cognito](docs/integrations/cognito.md) | The user pool, app client and adding users |
| [Neon](docs/integrations/neon.md) | Branches and connection strings |
| **[flows/](docs/flows/)** | **Processes, start to finish** |
| [Completing a habit](docs/flows/completing-a-habit.md) | Tap to saved check-in, periods, time zones, streaks ([diagram](docs/flows/completing-a-habit.html)) |
| [Sign-in](docs/flows/sign-in.md) | Sign-in, first-time new password, sessions |
| [Home screen app](docs/flows/home-screen-app.md) | Adding it to a phone, icons, what reloads when |
| **[reference/](docs/reference/)** | **Lookup tables** |
| [Backend API](docs/reference/api.md) | Every route: request and answer |
| [Database schema](docs/reference/schema.md) | Every table, with a [diagram](docs/reference/schema.html) |
| [Change checklists](docs/reference/change-checklists.md) | Every file to touch for a schema change, a new route, a new habit option |
| **[business/](docs/business/)** | **What the app is, for people rather than code** |
| [Product](docs/business/product.md) | What it's for, and why completing a habit feels the way it does |
| [AI instructions](CLAUDE.md) | Rules for Claude: priorities, code, time and backend rules |

## Project structure

```
habit-tracker/
├── README.md, CLAUDE.md       this file; AI instructions (both must stay in the root)
├── docs/                      everything else to read (table above)
│   ├── integrations/          one doc per outside service: aws, cognito, neon
│   ├── flows/                 processes start to finish, each diagram next to its doc
│   ├── reference/             lookup tables: api, schema, change checklists
│   └── business/              what the app is and why
├── index.html, vite.config.js Vite entry (home screen meta tags live in index.html)
├── public/                    manifest.webmanifest, app icons, favicon
├── src/                       the app (React 19 + Vite); all of it ships to the browser
│   ├── App.jsx                routes: /sign-in, / (overview), /stats
│   ├── config/appConfig.js    backend URL (local or the Lambda), Cognito IDs
│   ├── styles/base.css        tokens (light mode only), buttons, fields
│   ├── api/                   backendApi.js: every backend call
│   ├── auth/                  Cognito calls, sign-in page, new-password step, guards
│   ├── habits/                overview page, habit card, habit icons, note and edit popups, useHabits
│   ├── stats/                 stats page, history grid
│   ├── rewards/               burst, confetti, chime, haptics, streak milestones
│   ├── settings/              settings popup (completion sound, sign out)
│   ├── components/            shared forms/ (incl. Switch), modals/ (base Modal), layout/ (top bar, logo, toast)
│   └── hooks/                 useAsyncAction, useBackendData
└── backend/                   the Lambda (Node, ESM); SAM packages this folder
    ├── template.yaml          SAM: the function, its Function URL, permission, log group
    ├── samconfig.toml         stack name, region, secret name
    ├── Makefile               make db-* and deploy-* commands
    ├── server.mjs             local dev server, same router as the Lambda
    ├── drizzle/               generated SQL migrations (don't hand-edit)
    ├── scripts/               migrate / status scripts
    ├── tests/<feature>/       automated tests (docs/testing.md); helpers/, setup.mjs
    └── src/
        ├── lambda.mjs         Lambda entry point
        ├── router.mjs         CORS, routing, error responses
        ├── config/            shared.mjs (app reads it too), config.mjs, secretsAccess.mjs
        ├── routes/            thin HTTP handlers, one file per URL area
        ├── accounts/          Cognito token check, users row, time zone
        ├── habits/            habits, check-ins, period math, habit options
        ├── stats/             streaks, rates, history
        ├── lib/               small generic helpers (request body)
        └── db/                schema.mjs (tables), client.mjs (connection)
```
