// Backend call for the stats page (GET /stats, docs/reference/api.md).

import { callBackend } from '../api/backendApi.js'

export const getStats = (signal) => callBackend('/stats', { signal })
