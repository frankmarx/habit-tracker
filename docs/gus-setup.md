# Gus Setup

One-time setup for everything outside the code, in order: Neon, Cognito,
Secrets Manager, Amplify, then the first deploys. About 30 minutes. All AWS
steps are in **us-east-1 (N. Virginia)**; check the region menu top right
before each one.

Each step ends with values to save. Either paste them into the files named,
or send them to Claude and it will commit them.

| Value | Goes in |
| --- | --- |
| Cognito User pool ID, Client ID | `backend/src/config/shared.mjs`, `cognito` |
| Amplify App ID | `backend/src/config/config.mjs`, `amplifyAppId` |
| `FunctionUrl` | `src/config/appConfig.js`, production `backendUrl` |

## 1. Neon database

1. [console.neon.tech](https://console.neon.tech) > **New project**. Name
   `habit-tracker`, cloud **AWS**, region **US East (N. Virginia)**,
   latest Postgres. **Create**.
2. **Branches**: rename the default branch (`main`) to `production`
   (⋯ > Rename). This holds your real habits.
3. **Create branch** > name `local`, parent `production`. **Create**. Only
   the backend on your Mac uses it, so testing never touches your real
   streaks. It's free and needs nothing else.
4. For each branch: **Dashboard** > **Connect** > pick the branch, turn on
   **Connection pooling**, copy the connection string. It looks like
   `postgresql://neondb_owner:...@ep-xxx-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require`
   (the host must contain `-pooler`).

Save: two connection strings (production, local).

## 2. Cognito user pool

1. AWS console > **Cognito** > **User pools** > **Create user pool**.
2. **Application type**: **Single-page application (SPA)**. App name
   `habit-tracker-web`. (SPA clients have no client secret, which the app
   needs.)
3. **Options for sign-in identifiers**: tick **Email** only. This can't be
   changed later.
4. **Self-registration**: leave it **off** (untick "Enable
   self-registration" if shown). You create every account.
5. **Required attributes for sign-up**: none. (If you add `name`, new users
   are asked for it at first sign-in; that works too.)
6. **Return URL**: `http://localhost:5173/` (unused; the app has its own
   sign-in page). **Create user directory**.
7. **Settings** > **Feature plans**: switch to **Lite** (free; the app
   doesn't use Essentials features).
8. **Sign-up**: confirm **Self-registration** is **Disabled**.
9. **App clients** > `habit-tracker-web` > **Edit**: check there's no
   client secret. **Authentication flows**: tick
   `ALLOW_USER_PASSWORD_AUTH` and `ALLOW_REFRESH_TOKEN_AUTH` (others can
   stay). **Save**. Copy the **Client ID**.
10. **Overview**: copy the **User pool ID** (like `us-east-1_AbC123xyz`).
11. **Users** > **Create user**: your email, tick **Mark email address as
    verified**, choose **Set a password** (temporary) or **Send an email
    invitation**. **Create user**. The app asks you for a new password at
    first sign-in. More users: [integrations/cognito.md](integrations/cognito.md#adding-a-user).

Save: User pool ID and Client ID → `shared.mjs`.

## 3. Secrets Manager

Two secrets, one per database branch: `prod/habit-tracker` for the Lambda,
`local/habit-tracker` for your Mac.

1. AWS console > **Secrets Manager** > **Store a new secret**.
2. **Other type of secret**. Key/value: key `DB_URL`, value the
   **production** connection string from step 1. Encryption key: default.
   **Next**.
3. Secret name `prod/habit-tracker`. **Next** > no rotation > **Next** >
   **Store**.
4. Repeat with the **local** connection string, name
   `local/habit-tracker`.

Check from your Mac (uses your AWS CLI login):

```
aws secretsmanager get-secret-value --region us-east-1 --secret-id prod/habit-tracker --query SecretString
```

## 4. Create the tables

From the repo (after `npm install` in `backend/`, see
[development.md](development.md#one-time-setup)):

```
cd backend
make db-migrate-local
make db-migrate-prod     # shows what's pending, type y
```

Both should end with `1 applied, 0 pending`.

## 5. Amplify app

1. AWS console > **Amplify** > **Create new app** > **GitHub** > authorize
   if asked > repo `frankmarx/habit-tracker`, branch `main`. **Next**.
2. Build settings: Amplify detects Vite (build `npm run build`, output
   `dist`). Leave everything else, no environment variables. **Next** >
   **Save and deploy**.
3. App > **Hosting** > **Rewrites and redirects** > **Manage redirects** >
   add: source
   `</^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|ttf|xml|webp|avif|webmanifest)$)([^.]+$)/>`,
   target `/index.html`, type **200 (Rewrite)**. **Save**.
4. App > **App settings** > **General settings**: copy the **App ID**
   (like `d1a2b3c4d5e6f`). Your app's URL is
   `https://main.<App ID>.amplifyapp.com`.

Save: App ID → `config.mjs` (`amplifyAppId`).

## 6. Deploy the backend

After the Cognito IDs and App ID are committed (the Lambda reads them):

```
cd backend
make deploy       # review the change set, type y
```

It ends by printing `FunctionUrl`. Save it → `appConfig.js` (production
`backendUrl`, no trailing slash), then merge so Amplify rebuilds.

Check: `curl -i <FunctionUrl>/habits` answers 401 `Not signed in`.

## 7. Put it on your phone

Open `https://main.<App ID>.amplifyapp.com` on your phone, sign in, set your
new password, then add it to the home screen
([home-screen-app.md](flows/home-screen-app.md)).

## If something's off

| Symptom | Fix |
| --- | --- |
| Sign-in says "Accounts are not set up yet" | Cognito IDs missing in `shared.mjs`, or Amplify hasn't rebuilt since |
| "Sign-in is not enabled for this app yet" | Step 2.9: tick `ALLOW_USER_PASSWORD_AUTH` |
| "Couldn't reach the server" after signing in | `backendUrl` blank, or `amplifyAppId` wrong (CORS); redeploy the backend after fixing `config.mjs` |
| Backend log: `Could not load secret` / AccessDenied | Secret name isn't `prod/habit-tracker` (must match `samconfig.toml` and `config.mjs`), or wrong region |
| Refreshing `/stats` shows a 404 | Step 5.3 rewrite missing |
