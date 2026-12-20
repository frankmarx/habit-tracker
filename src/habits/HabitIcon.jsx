import { habitIcon } from './habitIcons.js'
import './HabitIcon.css'

// A habit's icon: a line icon in a small colored circle. size is the
// circle's diameter in px (the card uses 30, the same as its check mark).
// onDone draws it white on a translucent circle, for green done cards.
function HabitIcon({ name, size = 30, onDone = false, className = '' }) {
  const { Icon, background, color } = habitIcon(name)
  return (
    <span
      className={`habit-icon${onDone ? ' habit-icon--on-done' : ''} ${className}`.trim()}
      style={{ '--icon-size': `${size}px`, '--icon-bg': background, '--icon-color': color }}
      aria-hidden="true"
    >
      <Icon size={Math.round(size * 0.55)} strokeWidth={2.2} />
    </span>
  )
}

export default HabitIcon
