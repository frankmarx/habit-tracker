import { createContext, useContext } from 'react'

// Who is signed in: { user, ready, refresh, signOut, sessionExpired },
// provided by AuthProvider.jsx.
export const AuthContext = createContext(null)

export function useAuth() {
  return useContext(AuthContext)
}
