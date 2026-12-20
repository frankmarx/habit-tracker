# Sign-in

How a user gets from the sign-in form to signed-in API calls. Pool settings
and adding users: [integrations/cognito.md](../integrations/cognito.md).

Every page except `/sign-in` needs a signed-in user, and every backend route
needs a signed-in user's token. There is no sign-up or forgot-password page:
Gus creates accounts and resets passwords in the console.

## Steps

1. **Sign in.** A signed-out visitor to any page goes to
   `/sign-in?next=<page>`. The page calls Cognito with `fetch`
   (`USER_PASSWORD_AUTH`, `src/auth/cognito.js`) and keeps the ID and
   refresh tokens in localStorage (`habit-tracker.session`).
2. **New account.** An account Gus just created answers with
   `NEW_PASSWORD_REQUIRED`. The page swaps to "Set a new password"
   (`NewPasswordForm.jsx`, also asks for a name if the pool requires one)
   and answers the challenge, which signs the user in.
3. **Staying signed in.** The ID token lasts an hour; it's refreshed with
   the refresh token (30 days) a minute before it expires. A network blip
   keeps the session; a refused refresh signs out. `AuthProvider.jsx` holds
   the user for the whole app.
4. **Calls.** `src/api/backendApi.js` sends `Authorization: Bearer <ID
   token>` and `X-Timezone` on every call. The backend checks the token
   with `aws-jwt-verify` (`backend/src/accounts/auth.mjs`) and creates the
   user's row on their first call.

## Errors the user sees

| Status | Meaning | App behavior |
| --- | --- | --- |
| 401 | Token missing, invalid or expired | Signs out and goes to `/sign-in` with "Your session has expired" |
| 503 | Cognito IDs blank in `shared.mjs` | The backend's message ("Accounts are not set up") |
| 0 | No answer (offline, or CORS refused) | "Couldn't reach the server" |
