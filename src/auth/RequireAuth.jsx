import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './useAuth.js'

// Wraps signed-in pages: signed-out visitors go to /sign-in?next=<this page>,
// so signing in lands back here.
function RequireAuth({ children }) {
  const { ready, user } = useAuth()
  const { pathname, search } = useLocation()
  if (!ready) return null
  if (!user) return <Navigate to={`/sign-in?next=${encodeURIComponent(pathname + search)}`} replace />
  return children
}

export default RequireAuth
