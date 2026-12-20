import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthContext } from './useAuth.js'
import { getCurrentUser, signOut as clearSession } from './cognito.js'

// Who is signed in, for the whole app (same as skinsense). Reads the Cognito
// session from localStorage on load, refreshing the ID token if needed:
//   user            { name, email } or null
//   ready           false until the first check finishes
//   refresh()       re-read the session (after sign-in)
//   signOut()       clear the session and go to /sign-in
//   sessionExpired()  same, with a notice above the sign-in form (API 401)
function AuthProvider({ children }) {
  const navigate = useNavigate()
  const [state, setState] = useState({ ready: false, user: null })

  const refresh = useCallback(async () => {
    const user = await getCurrentUser().catch(() => null)
    setState({ ready: true, user })
    return user
  }, [])

  useEffect(() => {
    getCurrentUser()
      .catch(() => null)
      .then((user) => setState({ ready: true, user }))
  }, [])

  const signOut = useCallback(
    (notice) => {
      clearSession()
      setState({ ready: true, user: null })
      navigate('/sign-in', { replace: true, state: notice ? { notice } : undefined })
    },
    [navigate],
  )

  const value = useMemo(
    () => ({
      ...state,
      refresh,
      signOut: () => signOut(),
      sessionExpired: () => signOut('Your session has expired. Please sign in again.'),
    }),
    [state, refresh, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
