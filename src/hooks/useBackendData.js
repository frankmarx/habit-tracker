import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../auth/useAuth.js'

// Loads data from the backend for a page: { data, setData, error, loading,
// reload }. load() is called with an AbortSignal and must return the data.
// A 401 signs the user out with "session expired". The data is reloaded
// whenever the app comes back to the foreground, so a home-screen app opened
// the next morning shows the new day instead of yesterday's check marks.
export function useBackendData(load) {
  const { sessionExpired } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const reload = useCallback(
    async (signal) => {
      try {
        const result = await load(signal)
        setData(result)
        setError('')
      } catch (err) {
        if (err.name === 'AbortError') return
        if (err.status === 401) return sessionExpired()
        setError(err.message)
      } finally {
        setLoading(false)
      }
    },
    [load, sessionExpired],
  )

  useEffect(() => {
    const controller = new AbortController()
    reload(controller.signal)
    const onVisible = () => document.visibilityState === 'visible' && reload()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      controller.abort()
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [reload])

  return { data, setData, error, loading, reload }
}
