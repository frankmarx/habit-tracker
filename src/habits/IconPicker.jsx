import { ICONS } from '../../backend/src/habits/habitOptions.mjs'
import './IconPicker.css'

// Grid of emoji to pick a habit's icon from (the list is in habitOptions.mjs,
// which the backend checks against too).
function IconPicker({ value, onChange }) {
  return (
    <div className="field">
      <span className="field__label" id="icon-picker-label">
        Icon
      </span>
      <div className="icon-picker" role="radiogroup" aria-labelledby="icon-picker-label">
        {ICONS.map((icon) => (
          <button
            key={icon}
            type="button"
            role="radio"
            aria-checked={value === icon}
            className={`icon-picker__option${value === icon ? ' icon-picker__option--on' : ''}`}
            onClick={() => onChange(icon)}
          >
            {icon}
          </button>
        ))}
      </div>
    </div>
  )
}

export default IconPicker
