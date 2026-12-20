// Loads the database URL from Secrets Manager (secret = config.secretId):
//   { "DB_URL": "postgresql://...-pooler.../neondb?sslmode=require" }
// Fetched once and cached; a failed fetch is retried on the next request.
// Locally this uses your AWS CLI login; in Lambda, the function's role.

import { GetSecretValueCommand, SecretsManagerClient } from '@aws-sdk/client-secrets-manager'
import config from './config.mjs'

const REQUIRED_KEYS = ['DB_URL']

let pending = null

// Reads one JSON secret. Also used by scripts/ to target a chosen environment.
export async function readSecret(secretId, region) {
  const client = new SecretsManagerClient({ region })
  const { SecretString } = await client.send(new GetSecretValueCommand({ SecretId: secretId }))
  return JSON.parse(SecretString)
}

async function fetchSecrets() {
  const secrets = await readSecret(config.secretId, config.region)
  const missing = REQUIRED_KEYS.filter((key) => !secrets[key])
  if (missing.length > 0) {
    throw new Error(`Secret ${config.secretId} is missing ${missing.join(', ')}`)
  }
  return { dbUrl: secrets.DB_URL }
}

export function loadSecrets() {
  pending ??= fetchSecrets().catch((error) => {
    pending = null
    throw error
  })
  return pending
}
