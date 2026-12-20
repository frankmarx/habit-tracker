// Backend settings that aren't secret, one block per environment:
//   local        `npm run dev` (server.mjs) and scripts
//   development  the habit-tracker-dev Lambda (Amplify `development` branch)
//   production   the habit-tracker-prod Lambda (Amplify `main` branch)
// Settings the app also needs (Cognito) are in shared.mjs and merged in.
// DB_URL is in Secrets Manager (secretsAccess.mjs), not here. The secret also
// picks the database: dev/habit-tracker holds the Neon development branch
// (local and the dev Lambda share it), prod/habit-tracker the production
// branch. If you change a secretId, change samconfig.toml too (it scopes the
// Lambda's IAM permission).

import * as shared from './shared.mjs'

// Amplify > the app > App settings > General > App ID (looks like d1a2b3c4d5e6f).
// Amplify serves each branch at https://<branch>.<appId>.amplifyapp.com,
// which is the only origin CORS lets call the deployed backend.
const amplifyAppId = 'dy17k28mhrhbu'
const amplifyOrigin = (branch) => (amplifyAppId ? `https://${branch}.${amplifyAppId}.amplifyapp.com` : '')

export const environments = {
  local: {
    region: 'us-east-1',
    secretId: 'dev/habit-tracker',
    // Vite on your Mac (npm run dev).
    allowedOrigins: ['http://localhost:5173'],
    port: 8788,
  },
  development: {
    region: 'us-east-1',
    secretId: 'dev/habit-tracker',
    allowedOrigins: [amplifyOrigin('development')],
  },
  production: {
    region: 'us-east-1',
    secretId: 'prod/habit-tracker',
    allowedOrigins: [amplifyOrigin('main')],
  },
}

// Lambda sets AWS_LAMBDA_FUNCTION_NAME itself (template.yaml names the
// functions habit-tracker-dev and habit-tracker-prod); we set no env vars.
const functionName = process.env.AWS_LAMBDA_FUNCTION_NAME
export const environment =
  functionName === 'habit-tracker-prod' ? 'production' : functionName ? 'development' : 'local'

const config = { ...shared[environment], ...environments[environment] }

export default config
