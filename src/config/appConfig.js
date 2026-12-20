// App settings baked into the frontend build. Nothing here is secret:
// everything in the frontend ships to the browser anyway.
//
// Which environment the app is in comes from where it runs, so there are no
// build variables:
//   local        `npm run dev` on your Mac
//   development  Amplify's development branch (https://development.<appId>.amplifyapp.com)
//   production   Amplify's main branch (https://main.<appId>.amplifyapp.com)
// Cognito IDs are in backend/src/config/shared.mjs, which the backend reads too.

import * as shared from '../../backend/src/config/shared.mjs'

export const environment = import.meta.env.DEV
  ? 'local'
  : window.location.hostname.startsWith('development.')
    ? 'development'
    : 'production'

// Backend base URL per environment, no trailing slash. The deployed ones are
// the FunctionUrl output of `make deploy-dev` / `make deploy-prod`.
const backendUrls = {
  local: 'http://localhost:8788',
  development: '',
  production: '',
}

const appConfig = {
  environment,
  backendUrl: backendUrls[environment].replace(/\/+$/, ''),
  cognito: shared[environment].cognito,
}

export default appConfig
