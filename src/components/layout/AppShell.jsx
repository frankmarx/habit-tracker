import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth.js'
import SoundToggle from '../../rewards/SoundToggle.jsx'
import './AppShell.css'

// The frame around every signed-in page: a top bar (app name, sound on/off,
// sign out) and a bottom tab bar like a native app (Today, Stats). Pages
// render in the middle through <Outlet />.
function AppShell() {
  const { signOut } = useAuth()

  return (
    <div className="shell">
      <header className="shell__top">
        <span className="shell__brand">
          <span className="shell__logo" aria-hidden="true">
            ✓
          </span>
          Habits
        </span>
        <div className="shell__actions">
          <SoundToggle />
          <button type="button" className="btn btn--plain btn--small" onClick={signOut}>
            Sign out
          </button>
        </div>
      </header>

      <main className="shell__main">
        <Outlet />
      </main>

      <nav className="shell__tabs" aria-label="Pages">
        <NavLink to="/" end className="shell__tab">
          <span className="shell__tab-icon" aria-hidden="true">
            ◉
          </span>
          Today
        </NavLink>
        <NavLink to="/stats" className="shell__tab">
          <span className="shell__tab-icon" aria-hidden="true">
            ▥
          </span>
          Stats
        </NavLink>
      </nav>
    </div>
  )
}

export default AppShell
