// Local dev server: `npm run dev` → http://localhost:8788. Uses the same
// router as the Lambda, the "local" block in src/config/config.mjs, and
// DB_URL from the prod/habit-tracker secret (via your AWS CLI login): the
// same database as the Lambda, so local taps are real check-ins.

import http from 'node:http'
import config from './src/config/config.mjs'
import { handleRequest } from './src/router.mjs'
import { loadSecrets } from './src/config/secretsAccess.mjs'

const server = http.createServer(async (req, res) => {
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)

  const result = await handleRequest({
    method: req.method,
    path: new URL(req.url, `http://localhost:${config.port}`).pathname,
    headers: req.headers,
    rawBody: Buffer.concat(chunks).toString('utf8'),
  })
  res.writeHead(result.statusCode, result.headers)
  res.end(result.body)
})

server.listen(config.port, async () => {
  console.log(`Backend listening: http://localhost:${config.port}`)
  try {
    await loadSecrets()
    console.log(`Loaded DB_URL from ${config.secretId}`)
  } catch (error) {
    console.error(
      `Could not load secret ${config.secretId}: ${error.message}\n` +
        'Check your AWS CLI login (aws sts get-caller-identity) and that the secret exists.',
    )
  }
  if (!config.cognito.userPoolId) console.warn('Cognito IDs are blank in src/config/shared.mjs: every route answers 503.')
})
