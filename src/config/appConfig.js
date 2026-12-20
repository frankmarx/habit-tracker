// App settings baked into the frontend build. Nothing here is secret:
// everything in the frontend ships to the browser anyway.
//
// `npm run dev` uses the local backend; `npm run build` (Amplify, main
// branch) uses the deployed Lambda. Cognito IDs are in
// backend/src/config/shared.mjs, which the backend reads too.

import { local, production } from '../../backend/src/config/shared.mjs'

const shared = import.meta.env.DEV ? local : production

const appConfig = {
  // Backend base URL, no trailing slash. Production is the FunctionUrl
  // output of `make deploy` (backend/template.yaml).
  backendUrl: (import.meta.env.DEV ? 'http://localhost:8788' : 'https://dsrmi7e4nxcrpzzwjrk4qe4une0kcpqv.lambda-url.us-east-1.on.aws').replace(/\/+$/, ''),
  cognito: shared.cognito,
}

export default appConfig
