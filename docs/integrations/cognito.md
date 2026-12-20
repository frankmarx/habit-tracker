# Cognito

One user pool for local and production. How sign-in works in the app:
[flows/sign-in.md](../flows/sign-in.md). Creating the pool:
[gus-setup.md, Cognito](../gus-setup.md#2-cognito-user-pool).

- The page calls Cognito directly (`src/auth/cognito.js`, no SDK) with the
  app client ID; the backend checks the ID token on every route
  (`backend/src/accounts/auth.mjs`).
- Pool and client IDs live in `cognito` in
  `backend/src/config/shared.mjs`. They're public by design.
- Settings the app depends on: email as the sign-in identifier, an app
  client with **no secret** and the `ALLOW_USER_PASSWORD_AUTH` and
  `ALLOW_REFRESH_TOKEN_AUTH` flows, and self-registration **off** (Gus
  creates every account).
- Each Cognito user gets a `users` row on their first request, keyed by
  the token's `sub` ([schema](../reference/schema.md)).

## Adding a user

1. AWS console > Cognito > the pool > **Users** > **Create user**.
2. Email address: theirs. Tick **Mark email address as verified**.
3. Choose **Send an email invitation** (Cognito emails a temporary
   password) or **Set a password** and send it yourself.
4. They open the app and sign in with it; the app asks for a new password
   (and a name, if the pool requires one).

A user stuck on "Force change password" who lost the temporary password:
open the user > **Actions** > **Reset password**, or delete and re-create
them. Removing someone: **Users** > the user > **Delete**. Their habits stay
in the database until you delete their `users` row (habits and check-ins go
with it).
