// Checks the Cognito ID token a browser sends as "Authorization: Bearer
// <token>" against the user pool in config (cognito, from shared.mjs). Used
// by accounts/signedInUser.mjs.

import { CognitoJwtVerifier } from 'aws-jwt-verify'
import config from '../config/config.mjs'

// Created once per Lambda container; it caches the pool's signing keys.
const verifier =
  config.cognito?.userPoolId && config.cognito?.clientId
    ? CognitoJwtVerifier.create({
        userPoolId: config.cognito.userPoolId,
        clientId: config.cognito.clientId,
        tokenUse: 'id',
      })
    : null

// { claims } when signed in, otherwise { error: { statusCode, body } } to
// return as the response.
export async function verifyRequest(headers) {
  if (!verifier) {
    return { error: { statusCode: 503, body: { error: 'Accounts are not set up' } } }
  }
  const token = (headers?.authorization ?? '').replace(/^Bearer\s+/i, '')
  try {
    return { claims: await verifier.verify(token) }
  } catch {
    return { error: { statusCode: 401, body: { error: 'Not signed in' } } }
  }
}
