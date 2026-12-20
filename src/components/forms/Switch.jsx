import './Switch.css'

// An on/off switch in the iOS style: a label on the left, the switch on the
// right. Built on a real checkbox, so it works with the keyboard and screen
// readers. onChange gets the new true/false.
function Switch({ id, label, hint, checked, onChange }) {
  return (
    <label className="switch" htmlFor={id}>
      <span className="switch__text">
        <span className="switch__label">{label}</span>
        {hint && <span className="switch__hint">{hint}</span>}
      </span>
      <input id={id} type="checkbox" role="switch" className="switch__input" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span className="switch__track" aria-hidden="true" />
    </label>
  )
}

export default Switch
