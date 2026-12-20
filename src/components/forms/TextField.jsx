// Label + input in the app's .field style. Extra props (type, placeholder,
// autoComplete, required, maxLength, ...) go straight to the <input>.
// onChange gets the new value, not the event. `hint` shows under the input.
// multiline renders a <textarea>.
function TextField({ id, label, value, onChange, hint, multiline = false, ...inputProps }) {
  const Input = multiline ? 'textarea' : 'input'
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <Input
        id={id}
        className="field__input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        {...inputProps}
      />
      {hint && <p className="field__hint">{hint}</p>}
    </div>
  )
}

export default TextField
