// Backend settings that aren't secret, one block per environment:
//   local        `npm run dev` (server.mjs) and scripts
//   production   the habit-tracker Lambda (Amplify `main` branch)
// Settings the app also needs (Cognito) are in shared.mjs and merged in.
// DB_URL is in Secrets Manager (secretsAccess.mjs), not here. The secret also
// picks the database: local/habit-tracker holds the Neon `local` branch
// (test data, so trying things never touches your real streaks),
// prod/habit-tracker the `production` branch. If you change the production
// secretId, change samconfig.toml too (it scopes the Lambda's IAM permission).

import * as shared from './shared.mjs'

// Amplify > the app > App settings > General > App ID (looks like d1a2b3c4d5e6f).
// Amplify serves main at https://main.<appId>.amplifyapp.com, the only
// origin CORS lets call the deployed backend. Blank = only localhost works.
const amplifyAppId = ''

export const environments = {
  local: {
    region: 'us-east-1',
    secretId: 'local/habit-tracker',
    allowedOrigins: ['http://localhost:5173'], // Vite on your Mac (npm run dev)
    port: 8788,
  },
  production: {
    region: 'us-east-1',
    secretId: 'prod/habit-tracker',
    allowedOrigins: amplifyAppId ? [`https://main.${amplifyAppId}.amplifyapp.com`] : [],
  },
}

// Lambda sets AWS_LAMBDA_FUNCTION_NAME itself; we set no env vars.
export const environment = process.env.AWS_LAMBDA_FUNCTION_NAME ? 'production' : 'local'

const config = { ...shared[environment], ...environments[environment] }

export default config
