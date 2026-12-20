import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { Settings } from 'lucide-react'
import AppLogo from './AppLogo.jsx'
import SettingsModal from '../../settings/SettingsModal.jsx'
import './AppShell.css'

// The frame around every signed-in page: one top bar with the logo, a
// Today / Stats switch in the middle and a settings gear on the right.
// Pages render below through <Outlet />.
function AppShell() {
  const [settingsOpen, setSettingsOpen] = useState(false)

  return (
    <div className="shell">
      <header className="shell__top">
        <AppLogo size={30} />
        <nav className="shell__switch" aria-label="Pages">
          <NavLink to="/" end className="shell__switch-link">
            Today
          </NavLink>
          <NavLink to="/stats" className="shell__switch-link">
            Stats
          </NavLink>
        </nav>
        <button type="button" className="icon-btn shell__settings" aria-label="Settings" onClick={() => setSettingsOpen(true)}>
          <Settings size={22} strokeWidth={2} />
        </button>
      </header>

      <main className="shell__main">
        <Outlet />
      </main>

      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
    </div>
  )
}

export default AppShell
