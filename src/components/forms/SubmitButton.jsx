// Full-width primary button that shows busyLabel while a request runs.
function SubmitButton({ busy, busyLabel, disabled, children, className = '', ...props }) {
  return (
    <button type="submit" className={`btn btn--primary btn--block ${className}`.trim()} disabled={busy || disabled} {...props}>
      {busy ? busyLabel : children}
    </button>
  )
}

export default SubmitButton
