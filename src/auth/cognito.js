// Cognito user pool calls, made straight to the public Cognito API with
// fetch (no AWS SDK or Amplify library, the same as charonrecords). None of
// these need AWS credentials, only the app client ID, which is why the
// client must have no secret. IDs: appConfig.cognito (from shared.mjs).
//
// There is no sign-up: Gus creates accounts in the Cognito console. A new
// account signs in with its temporary password and gets a "Set a new
// password" step first (NEW_PASSWORD_REQUIRED, as in skinsense).
//
// Tokens are kept in localStorage; the ID token (1 hour) is refreshed with
// the refresh token (30 days by default) when it's close to expiring.

import appConfig from '../config/appConfig.js'

const { region, userPoolId, clientId } = appConfig.cognito
const STORAGE_KEY = 'habit-tracker.session'

export const cognitoConfigured = Boolean(userPoolId && clientId)

// Plain-language text for the errors people actually hit. Each entry matches
// the error type and, where one type covers several cases, part of
// Cognito's message.
const MESSAGES = [
  {
    code: 'InvalidPasswordException',
    text: 'Password needs at least 8 characters, with upper and lower case letters, a number and a symbol.',
  },
  { code: 'LimitExceededException', text: 'Too many tries. Wait a few minutes and try again.' },
  { code: 'TooManyRequestsException', text: 'Too many tries. Wait a few minutes and try again.' },
  {
    code: 'NotAuthorizedException',
    match: 'USER_PASSWORD_AUTH',
    text: 'Sign-in is not enabled for this app yet (the app client needs ALLOW_USER_PASSWORD_AUTH).',
  },
  {
    code: 'NotAuthorizedException',
    match: 'expired',
    text: 'This temporary password has expired. Ask for a new invitation.',
  },
  { code: 'NotAuthorizedException', text: 'Wrong email or password.' },
  { code: 'UserNotFoundException', text: 'Wrong email or password.' },
]

async function call(action, body) {
  if (!cognitoConfigured) throw new Error('Accounts are not set up yet.')
  let response
  try {
    response = await fetch(`https://cognito-idp.${region}.amazonaws.com/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-amz-json-1.1',
        'X-Amz-Target': `AWSCognitoIdentityProviderService.${action}`,
      },
      body: JSON.stringify({ ClientId: clientId, ...body }),
    })
  } catch {
    throw new Error("Couldn't reach Cognito. Check your connection and try again.")
  }

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const code = (data.__type ?? '').split('#').pop()
    const message = data.message ?? ''
    const entry = MESSAGES.find((m) => m.code === code && (!m.match || message.includes(m.match)))
    const error = new Error(entry?.text ?? (message || 'Something went wrong.'))
    error.code = code
    throw error
  }
  return data
}

// The pool's sign-in identifier: the email, trimmed and lowercased.
export const toUsername = (email) => email.trim().toLowerCase()

function decodeClaims(jwt) {
  const payload = jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
  const json = decodeURIComponent(
    atob(payload)
      .split('')
      .map((c) => `%${c.charCodeAt(0).toString(16).padStart(2, '0')}`)
      .join(''),
  )
  return JSON.parse(json)
}

function readSession() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY))
  } catch {
    return null
  }
}

function saveSession(result, previous) {
  const session = {
    idToken: result.IdToken,
    // Refresh responses don't include a new refresh token; keep the old one.
    refreshToken: result.RefreshToken ?? previous?.refreshToken,
    expiresAt: decodeClaims(result.IdToken).exp * 1000,
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
  return session
}

// Quick, offline check used for redirects: is there a session to resume?
export function hasSession() {
  return Boolean(readSession()?.refreshToken)
}

// Signs in with email and password. Returns null when signed in, or
// { challenge: 'NEW_PASSWORD_REQUIRED', session, needsName } for an account
// Gus just created, which must set a new password first (completeNewPassword).
export async function signIn({ email, password }) {
  const data = await call('InitiateAuth', {
    AuthFlow: 'USER_PASSWORD_AUTH',
    AuthParameters: { USERNAME: toUsername(email), PASSWORD: password },
  })
  if (data.AuthenticationResult) {
    saveSession(data.AuthenticationResult)
    return null
  }
  if (data.ChallengeName === 'NEW_PASSWORD_REQUIRED') {
    let required = []
    try {
      required = JSON.parse(data.ChallengeParameters?.requiredAttributes ?? '[]')
    } catch {
      required = []
    }
    return { challenge: data.ChallengeName, session: data.Session, needsName: required.includes('userAttributes.name') }
  }
  // MFA and other challenges aren't set up on the pool.
  throw new Error('This account needs a sign-in step this app does not support yet.')
}

// Answers NEW_PASSWORD_REQUIRED from signIn and signs in.
export async function completeNewPassword({ email, password, session, name }) {
  const responses = { USERNAME: toUsername(email), NEW_PASSWORD: password }
  if (name) responses['userAttributes.name'] = name
  const data = await call('RespondToAuthChallenge', {
    ChallengeName: 'NEW_PASSWORD_REQUIRED',
    Session: session,
    ChallengeResponses: responses,
  })
  if (!data.AuthenticationResult) throw new Error('This account needs a sign-in step this app does not support yet.')
  saveSession(data.AuthenticationResult)
}

export function signOut() {
  localStorage.removeItem(STORAGE_KEY)
}

// A valid ID token, refreshed if it expires within a minute. Returns null
// (and clears the session) when the user has to sign in again.
export async function getIdToken() {
  const session = readSession()
  if (!session?.refreshToken) return null
  if (session.expiresAt - Date.now() > 60_000) return session.idToken

  try {
    const data = await call('InitiateAuth', {
      AuthFlow: 'REFRESH_TOKEN_AUTH',
      AuthParameters: { REFRESH_TOKEN: session.refreshToken },
    })
    return saveSession(data.AuthenticationResult, session).idToken
  } catch (error) {
    // Keep the session through a network blip; drop it once Cognito says no.
    if (error.code) signOut()
    return null
  }
}

// Name and email from the ID token, or null when signed out.
export async function getCurrentUser() {
  const token = await getIdToken()
  if (!token) return null
  const claims = decodeClaims(token)
  return { name: claims.name ?? null, email: claims.email ?? null }
}
