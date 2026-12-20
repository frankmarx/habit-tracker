// The error and notice lines under forms. Renders nothing when both are empty.
function FormMessage({ error, notice }) {
  return (
    <>
      {error && (
        <p className="form-message form-message--error" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="form-message" role="status">
          {notice}
        </p>
      )}
    </>
  )
}

export default FormMessage
