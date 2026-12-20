import Modal from '../components/modals/Modal.jsx'
import { useAuth } from '../auth/useAuth.js'
import './SettingsModal.css'

// Settings popup from the gear in the top bar: who is signed in, and
// Sign out.
function SettingsModal({ onClose }) {
  const { user, signOut } = useAuth()

  return (
    <Modal title="Settings" onClose={onClose}>
      <div className="settings">
        {user?.email && <p className="settings__account muted">Signed in as {user.email}</p>}
        <button type="button" className="btn btn--danger-text settings__sign-out" onClick={signOut}>
          Sign out
        </button>
      </div>
    </Modal>
  )
}

export default SettingsModal
