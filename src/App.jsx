import { Suspense, lazy } from 'react'
import { Navigate, Outlet, RouterProvider, createBrowserRouter } from 'react-router-dom'
import AuthProvider from './auth/AuthProvider.jsx'
import RequireAuth from './auth/RequireAuth.jsx'
import SignedOutOnly from './auth/SignedOutOnly.jsx'
import AppShell from './components/layout/AppShell.jsx'
import OverviewPage from './habits/OverviewPage.jsx'

// Pages: /sign-in, / (overview) and /stats. The overview loads with the app;
// sign-in and stats are their own chunks, loaded on first visit.
const SignInPage = lazy(() => import('./auth/SignInPage.jsx'))
const StatsPage = lazy(() => import('./stats/StatsPage.jsx'))

// AuthProvider needs the router (it navigates on sign-out), so it wraps
// every route from inside.
function Root() {
  return (
    <AuthProvider>
      <Suspense fallback={null}>
        <Outlet />
      </Suspense>
    </AuthProvider>
  )
}

const router = createBrowserRouter([
  {
    element: <Root />,
    children: [
      {
        path: '/sign-in',
        element: (
          <SignedOutOnly>
            <SignInPage />
          </SignedOutOnly>
        ),
      },
      {
        element: (
          <RequireAuth>
            <AppShell />
          </RequireAuth>
        ),
        children: [
          { path: '/', element: <OverviewPage /> },
          { path: '/stats', element: <StatsPage /> },
        ],
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])

function App() {
  return <RouterProvider router={router} />
}

export default App
