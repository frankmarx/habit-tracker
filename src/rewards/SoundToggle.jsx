import { useSyncExternalStore } from 'react'
import { setSoundOn, soundOn, subscribeSound } from './sound.js'

// Bell button in the top bar that turns the completion chime on or off.
function SoundToggle() {
  const on = useSyncExternalStore(subscribeSound, soundOn)
  return (
    <button
      type="button"
      className="icon-btn"
      aria-pressed={on}
      aria-label={on ? 'Turn sound off' : 'Turn sound on'}
      onClick={() => setSoundOn(!on)}
    >
      {on ? '🔔' : '🔕'}
    </button>
  )
}

export default SoundToggle
