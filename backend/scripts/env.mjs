// Shared by the scripts in this folder: picks an environment block from
// src/config/config.mjs by name and opens its database (DB_URL from that
// environment's secret). Uses your AWS CLI login.

import { environments } from '../src/config/config.mjs'
import { readSecret } from '../src/config/secretsAccess.mjs'
import { connect } from '../src/db/client.mjs'
import { header } from './log.mjs'

export async function openDatabase(envName, title = 'Habit Tracker DB') {
  const env = environments[envName]
  if (!env) {
    throw new Error(`Unknown environment "${envName}" (use ${Object.keys(environments).join(', ')})`)
  }
  const secrets = await readSecret(env.secretId, env.region)
  if (!secrets.DB_URL) throw new Error(`Secret ${env.secretId} has no DB_URL`)
  const host = new URL(secrets.DB_URL).host
  header(`${title} · ${envName}`, `${host.split('.')[0]} · DB_URL from ${env.secretId}`)
  return { env, ...connect(secrets.DB_URL, { max: 1 }) }
}
