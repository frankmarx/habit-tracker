# AWS

Every AWS service the app uses, what's there and its permissions. All in
us-east-1. First-time setup steps: [gus-setup.md](../gus-setup.md). Deploy
commands: [development.md, Deploying](../development.md#deploying).
Accounts have their own doc: [cognito.md](cognito.md).

```
Phone (home screen app) ──► Amplify (dist/, main branch)
   │
   ├──► Cognito (sign-in, straight from the page)
   │
   └──► Lambda Function URL (habit-tracker)
                 ├──► Secrets Manager (DB_URL)
                 └──► Neon Postgres (outside AWS)
```

## At a glance

| Service | What's there |
| --- | --- |
| Amplify | One app, branch `main`, default `amplifyapp.com` URL |
| Lambda (SAM) | Stack `habit-tracker`: function `habit-tracker` with a Function URL |
| Secrets Manager | `prod/habit-tracker` (the Lambda) and `local/habit-tracker` (your Mac), each `{ "DB_URL": "..." }` |
| Cognito | One user pool for local and production ([cognito.md](cognito.md)) |
| CloudWatch | Logs `/aws/lambda/habit-tracker`, kept 30 days |
| Neon (outside AWS) | Postgres, branches `production` and `local` ([neon.md](neon.md)) |

## Amplify

- Connected to the GitHub repo, branch `main`, auto-building on push:
  build command `npm run build`, output `dist` (`amplify.yml` isn't needed;
  Amplify detects Vite).
- No custom domain. The app is served at
  `https://main.<appId>.amplifyapp.com`; the App ID goes in `amplifyAppId`
  in `backend/src/config/config.mjs` so CORS lets that origin call the
  backend.
- SPA rewrite (App > Hosting > Rewrites and redirects), so `/stats`
  survives a refresh: source
  `</^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|ttf|xml|webp|avif|webmanifest)$)([^.]+$)/>`,
  target `/index.html`, type 200 (Rewrite).
- No Amplify environment variables.

## Lambda (SAM)

One function (`backend/template.yaml`, settings in
`backend/samconfig.toml`):

- `habit-tracker`, Node 26, arm64, 256 MB, 10 s timeout.
- Function URL with `AuthType: NONE`; the code checks the Cognito token on
  every route. Since October 2025 a public Function URL also needs a
  `lambda:InvokeFunction` permission with `InvokedViaFunctionUrl`, which the
  template adds.
- **No CORS on the Function URL** on purpose: `backend/src/router.mjs`
  owns CORS. Two sets of headers make browsers reject the response.
- Permission: `secretsmanager:GetSecretValue` on `prod/habit-tracker` only.
- No VPC: it reaches Neon over the internet.
- Output `FunctionUrl`: goes in the production `backendUrl` in `src/config/appConfig.js`.

## Secrets Manager

Two secrets, `prod/habit-tracker` (read by the Lambda) and
`local/habit-tracker` (read by the backend on your Mac), each a JSON object
with one key, `DB_URL`
([development.md, Config and secrets](../development.md#config-and-secrets)).
Changing a value needs no deploy: the Lambda picks it up on its next cold
start. Your AWS CLI login needs `GetSecretValue` on both for local runs and
`make db-*`.
