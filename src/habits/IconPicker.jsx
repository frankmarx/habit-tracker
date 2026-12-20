import { ICONS } from '../../backend/src/habits/habitOptions.mjs'
import HabitIcon from './HabitIcon.jsx'
import './IconPicker.css'

// Grid of icons to pick a habit's icon from (names in habitOptions.mjs,
// which the backend checks against too; looks in habitIcons.js).
function IconPicker({ value, onChange }) {
  return (
    <div className="field">
      <span className="field__label" id="icon-picker-label">
        Icon
      </span>
      <div className="icon-picker" role="radiogroup" aria-labelledby="icon-picker-label">
        {ICONS.map((name) => (
          <button
            key={name}
            type="button"
            role="radio"
            aria-checked={value === name}
            aria-label={name.replace('-', ' ')}
            className={`icon-picker__option${value === name ? ' icon-picker__option--on' : ''}`}
            onClick={() => onChange(name)}
          >
            <HabitIcon name={name} size={36} />
          </button>
        ))}
      </div>
    </div>
  )
}

export default IconPicker
