// Settings both the app (frontend) and the backend read, one block per
// environment. The app imports this through Vite and picks a block by where
// it runs (src/config/appConfig.js); the backend picks by which Lambda it is
// (config.mjs). It lives in backend/ because SAM only packages this folder.
//
// NO SECRETS. This file ships to the browser. DB_URL stays in Secrets
// Manager. Setup for these values: docs/integrations/cognito.md.

// One Cognito user pool for every environment. The app client must have NO
// secret. Blank IDs = sign-in shows "Accounts are not set up" and the
// backend answers 503.
const cognito = {
  region: 'us-east-1',
  userPoolId: 'us-east-1_JJmTiqHmF',
  clientId: '2t735c2547ja2a35d38p2jbjfk',
}

export const local = { cognito }
export const development = { cognito }
export const production = { cognito }
