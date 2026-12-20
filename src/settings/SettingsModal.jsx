import { useSyncExternalStore } from 'react'
import Modal from '../components/modals/Modal.jsx'
import Switch from '../components/forms/Switch.jsx'
import { useAuth } from '../auth/useAuth.js'
import { setSoundOn, soundOn, subscribeSound } from '../rewards/sound.js'
import './SettingsModal.css'

// Settings popup from the gear in the top bar: the completion sound switch
// and Sign out. The sound choice is kept on this device (rewards/sound.js).
function SettingsModal({ onClose }) {
  const { user, signOut } = useAuth()
  const sound = useSyncExternalStore(subscribeSound, soundOn)

  return (
    <Modal title="Settings" onClose={onClose}>
      <div className="settings">
        <div className="settings__group">
          <Switch id="setting-sound" label="Completion sound" hint="A short chime when you finish a habit" checked={sound} onChange={setSoundOn} />
        </div>
        {user?.email && <p className="settings__account muted">Signed in as {user.email}</p>}
        <button type="button" className="btn btn--danger-text settings__sign-out" onClick={signOut}>
          Sign out
        </button>
      </div>
    </Modal>
  )
}

export default SettingsModal
