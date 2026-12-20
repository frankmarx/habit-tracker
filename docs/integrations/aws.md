# AWS

Every AWS service the app uses, what's there and its permissions. All in
us-east-1. First-time setup steps: [gus-setup.md](../gus-setup.md). Deploy
commands: [development.md, Deploying](../development.md#deploying).
Accounts have their own doc: [cognito.md](cognito.md).

```
Phone (home screen app) ──► Amplify (dist/, main = prod, development = dev)
   │
   ├──► Cognito (sign-in, straight from the page)
   │
   └──► Lambda Function URL (habit-tracker-prod / -dev)
                 ├──► Secrets Manager (DB_URL)
                 └──► Neon Postgres (outside AWS)
```

## At a glance

| Service | What's there |
| --- | --- |
| Amplify | One app, two branches: `main` (prod) and `development` (dev), default `amplifyapp.com` URLs |
| Lambda (SAM) | Stacks `habit-tracker-dev` and `habit-tracker-prod`, one function each with a Function URL |
| Secrets Manager | `dev/habit-tracker`, `prod/habit-tracker`, each `{ "DB_URL": "..." }` |
| Cognito | One user pool for every environment ([cognito.md](cognito.md)) |
| CloudWatch | Logs `/aws/lambda/habit-tracker-dev` and `-prod`, kept 30 days |
| Neon (outside AWS) | Postgres, branches `development` and `production` ([neon.md](neon.md)) |

## Amplify

- Connected to the GitHub repo. Branches `main` and `development`, each
  auto-building on push: build command `npm run build`, output `dist`
  (`amplify.yml` isn't needed; Amplify detects Vite).
- No custom domain. Each branch is served at
  `https://<branch>.<appId>.amplifyapp.com`; the App ID goes in
  `amplifyAppId` in `backend/src/config/config.mjs` so CORS lets those two
  origins call the backend.
- SPA rewrite (App > Hosting > Rewrites and redirects), so `/stats`
  survives a refresh: source
  `</^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|ttf|xml|webp|avif|webmanifest)$)([^.]+$)/>`,
  target `/index.html`, type 200 (Rewrite).
- No Amplify environment variables.

## Lambda (SAM)

One function per stage (`backend/template.yaml`, stage settings in
`backend/samconfig.toml`):

- `habit-tracker-<stage>`, Node 26, arm64, 256 MB, 10 s timeout.
- Function URL with `AuthType: NONE`; the code checks the Cognito token on
  every route. Since October 2025 a public Function URL also needs a
  `lambda:InvokeFunction` permission with `InvokedViaFunctionUrl`, which the
  template adds.
- **No CORS on the Function URL** on purpose: `backend/src/router.mjs`
  owns CORS. Two sets of headers make browsers reject the response.
- Permission: `secretsmanager:GetSecretValue` on its stage's secret only.
- No VPC: it reaches Neon over the internet.
- Output `FunctionUrl`: goes in `backendUrls` in `src/config/appConfig.js`.

## Secrets Manager

Two secrets, `dev/habit-tracker` and `prod/habit-tracker`, each a JSON
object with one key, `DB_URL`
([development.md, Config and secrets](../development.md#config-and-secrets)).
Changing a value needs no deploy: the Lambda picks it up on its next cold
start. Your AWS CLI login needs `GetSecretValue` on both for local dev and
`make db-*`.
