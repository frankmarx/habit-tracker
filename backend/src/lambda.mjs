// Lambda entry point (template.yaml: Handler src/lambda.handler). Turns the
// Function URL event into a plain request for router.mjs, the same router
// server.mjs uses locally.

import { handleRequest } from './router.mjs'

export const handler = async (event) => {
  let rawBody = event.body ?? ''
  if (event.isBase64Encoded) rawBody = Buffer.from(rawBody, 'base64').toString('utf8')

  return handleRequest({
    method: event.requestContext?.http?.method ?? 'GET',
    path: event.requestContext?.http?.path ?? '/',
    headers: event.headers ?? {},
    rawBody,
  })
}
