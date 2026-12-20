// Backend settings that aren't secret, one block per environment:
//   local        `npm run dev` (server.mjs) and scripts
//   production   the habit-tracker Lambda (Amplify `main` branch)
// Settings the app also needs (Cognito) are in shared.mjs and merged in.
// DB_URL is in Secrets Manager (secretsAccess.mjs), not here. There's one
// database (Neon `production` branch) and one secret, prod/habit-tracker:
// local runs read it with your AWS CLI login, so what you tap locally lands
// in your real habits. If you change secretId, change samconfig.toml too (it
// scopes the Lambda's IAM permission).

import * as shared from './shared.mjs'

// Amplify > the app > App settings > General > App ID (looks like d1a2b3c4d5e6f).
// Amplify serves main at https://main.<appId>.amplifyapp.com, the only
// origin CORS lets call the deployed backend. Blank = only localhost works.
const amplifyAppId = 'dy17k28mhrhbu'

export const environments = {
  local: {
    region: 'us-east-1',
    secretId: 'prod/habit-tracker', // same database as the Lambda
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
