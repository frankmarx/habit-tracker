# Development

How to set up, run, configure and deploy the app and backend. First-time
console setup (Cognito, Neon, Secrets Manager, Amplify) is in
[gus-setup.md](gus-setup.md); how each service is set up is in
[integrations/](integrations/).

## Branches

- `main` is production; Amplify deploys every push. There is no deployed
  dev environment: try changes locally, then merge.
- New work goes on a branch with a PR into `main`, squash-merged.
- Claude works on its own `claude/...` branches. To review one in VS Code:
  `git fetch origin <branch> && git checkout <branch>`. Leave `// REVIEW`
  comments in the files and Claude will work through them.

## Environments

| | Local | Production |
| --- | --- | --- |
| App | `npm run dev`, http://localhost:5173 | Amplify `main` branch, `https://main.<appId>.amplifyapp.com` |
| Backend | `npm run dev` in `backend/`, http://localhost:8788 | Lambda `habit-tracker` (stack `habit-tracker`) |
| Secret | `local/habit-tracker` | `prod/habit-tracker` |
| Database | Neon `local` branch (test data) | Neon `production` branch (your real habits) |
| Cognito | same pool | same pool |

How each side knows where it is, with no env vars: the app uses
`import.meta.env.DEV` (`npm run dev` vs a build, `src/config/appConfig.js`);
the backend checks whether it's running on Lambda
(`backend/src/config/config.mjs`).

## One-time setup

Install the tools (macOS):

```
brew install node awscli aws-sam-cli
aws configure        # or: aws sso login
```

- Node 22 or newer (the Lambda runs Node 26).
- AWS CLI with a login. The local backend and the `make db-*` commands use
  it to read the `local/habit-tracker` and `prod/habit-tracker` secrets, so
  it needs `secretsmanager:GetSecretValue` on them.
- SAM CLI, to deploy the backend. No Docker needed.

Then install packages:

```
npm install
cd backend && npm install && cd ..
```

The console side (pool, database, secrets, Amplify app) has to exist before
the app works end to end: [gus-setup.md](gus-setup.md).

## Running locally

Two terminals:

```
npm run dev                  # 1. app, http://localhost:5173
cd backend && npm run dev    # 2. backend, http://localhost:8788
```

- The backend prints `Loaded DB_URL from local/habit-tracker` when it can
  reach the secret, and warns if the Cognito IDs are blank.
- Sign in with a user from the Cognito pool (adding one:
  [integrations/cognito.md](integrations/cognito.md#adding-a-user)).
- Locally you use the Neon `local` branch, so taps while testing never
  land in your real streaks.
- To look at it at phone size, use the browser's device toolbar. The
  completion buzz only works on a real phone.

## Config and secrets

No `.env` files and no environment variables. Settings are in checked-in
config files; the one secret is in AWS Secrets Manager (us-east-1).

| Where | What | Local | Production | Tests |
| --- | --- | --- | --- | --- |
| `backend/src/config/shared.mjs` | Read by app and backend: Cognito `region`, `userPoolId`, `clientId`. **Ships to the browser: no secrets.** | `local` block | `production` block (same pool) | Cognito is faked |
| `src/config/appConfig.js` | App only: backend URL | `http://localhost:8788` | the `FunctionUrl` from `make deploy` | not used |
| `backend/src/config/config.mjs` | Backend only: secret name, allowed CORS origins (from `amplifyAppId`), local port | `local` block | `production` block | `local` block |
| Secret `local/habit-tracker` / `prod/habit-tracker` | JSON with `DB_URL`: the Neon pooled connection string, ending `?sslmode=require` | `local/` (Neon `local`) | `prod/` (Neon `production`) | never read: `tests/setup.mjs` mocks it and the database |
| `backend/samconfig.toml` | Stack name, region, `SecretName` (must match the production `secretId` in `config.mjs`) | | yes | |
| `backend/src/habits/habitOptions.mjs` | Cycles, statuses, icons, length limits (app and backend) | same | same | same |

- `shared.mjs` and `habitOptions.mjs` live in `backend/` because SAM only
  packages that folder; the app imports them through Vite.
- A change to `shared.mjs` or `habitOptions.mjs` needs both deploys
  (Amplify and SAM).
- Changing a secret needs no deploy: the Lambda picks it up on its next cold
  start, the local backend on restart.
- `amplifyAppId` in `config.mjs` must be set before the deployed backend
  accepts calls from Amplify (CORS). Blank = only localhost works.

## Database

Neon Postgres, through Drizzle. The secret's `DB_URL` picks the database.
Schema: `backend/src/db/schema.mjs` ([tables and diagram](reference/schema.md)).

From `backend/` (uses your AWS login to read `DB_URL`):

```
make db-generate        # after editing schema.mjs: writes a migration to drizzle/
make db-migrate-local   # apply it to the local branch, then test locally
make db-migrate-prod    # apply it to production (shows pending, asks first)
make db-status-local    # or db-status-prod: applied vs pending
```

- Commit the generated `drizzle/` files with the schema change.
- Never edit a migration that has been applied; add a new one.
- Migrate production before deploying code that needs the new schema.
- Every file to touch for a schema change:
  [reference/change-checklists.md](reference/change-checklists.md).

## Checks

Before opening a PR:

```
npm run lint                 # oxlint
npm run build                # must build cleanly
cd backend && npm test       # backend tests, see testing.md
```

Then click through what you touched with both servers running, at phone
size: tap a card, Done, Undo, Add note, a new habit, the stats page.

## Deploying

| What changed | Do this |
| --- | --- |
| App (`src/`, `public/`, `index.html`) | Merge to `main`; Amplify builds and deploys it |
| Backend (`backend/src/`, `template.yaml`) | `cd backend && make deploy` |
| `shared.mjs` or `habitOptions.mjs` | Both of the above |
| Database schema | `make db-migrate-prod` first, then deploy the code |
| A secret value | Nothing; picked up on the Lambda's next cold start |

### App (Amplify)

Amplify builds `main` on every push with `npm run build` and serves
`dist/`. App settings and the rewrite rule:
[integrations/aws.md, Amplify](integrations/aws.md#amplify).

### Backend (SAM)

Needs the SAM CLI and an AWS CLI login that can deploy CloudFormation
stacks. No Docker. From `backend/`:

```
make deploy      # sam build && sam deploy
```

`sam build` installs production dependencies into `.aws-sam/` (gitignored);
`sam deploy` shows the changes, asks to confirm, then deploys. Settings come
from `samconfig.toml`, so `--guided` isn't needed.

The first deploy prints a `FunctionUrl`. Put it, without the trailing
slash, as the production `backendUrl` in `src/config/appConfig.js` and merge
so Amplify rebuilds. What the stack contains:
[integrations/aws.md, Lambda](integrations/aws.md#lambda-sam).

### Order for a change with a migration

1. `make db-migrate-local`, test locally.
2. `make db-migrate-prod`.
3. `make deploy` if the backend changed.
4. Merge the PR into `main`; Amplify deploys the app.

### Checking a deploy

- `curl -i -X OPTIONS -H "Origin: https://main.<appId>.amplifyapp.com" <FunctionUrl>/habits`
  returns 204 with one set of `Access-Control-Allow-*` headers. No
  `Access-Control-Allow-Origin` means `amplifyAppId` in `config.mjs` is
  wrong or blank.
- `curl -i <FunctionUrl>/habits` returns 401 (`Not signed in`). A 503 means
  the Cognito IDs in `shared.mjs` are blank.
- Logs: CloudWatch > Log groups > `/aws/lambda/habit-tracker`, or
  `sam logs -n BackendFunction --tail` from `backend/`. Each request is one JSON line; errors include the message.
