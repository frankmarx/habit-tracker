import { Navigate } from 'react-router-dom'
import { useAuth } from './useAuth.js'

// Wraps /sign-in: signed-in users go straight to the overview.
function SignedOutOnly({ children }) {
  const { ready, user } = useAuth()
  if (!ready) return null
  if (user) return <Navigate to="/" replace />
  return children
}

export default SignedOutOnly
