import { useState } from 'react'
import TextField from '../components/forms/TextField.jsx'
import SubmitButton from '../components/forms/SubmitButton.jsx'
import FormMessage from '../components/forms/FormMessage.jsx'
import { useAsyncAction } from '../hooks/useAsyncAction.js'
import { completeNewPassword } from './cognito.js'

// First sign-in of an account Gus created: replace the temporary password
// (and give a name, if the pool asks for one). onDone runs once signed in.
function NewPasswordForm({ email, challenge, onDone }) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [name, setName] = useState('')
  const { busy, error, setError, run } = useAsyncAction()

  function handleSubmit(event) {
    event.preventDefault()
    if (password !== confirm) {
      setError("The passwords don't match.")
      return
    }
    run(async () => {
      await completeNewPassword({ email, password, session: challenge.session, name: challenge.needsName ? name : undefined })
      await onDone()
    })
  }

  return (
    <form className="stack" onSubmit={handleSubmit}>
      <p className="muted">Welcome! Pick a password to replace the temporary one.</p>
      {challenge.needsName && (
        <TextField id="new-name" label="Your name" value={name} onChange={setName} autoComplete="name" required />
      )}
      <TextField
        id="new-password"
        label="New password"
        type="password"
        value={password}
        onChange={setPassword}
        autoComplete="new-password"
        hint="8+ characters with upper and lower case, a number and a symbol."
        required
      />
      <TextField
        id="new-password-confirm"
        label="New password again"
        type="password"
        value={confirm}
        onChange={setConfirm}
        autoComplete="new-password"
        required
      />
      <SubmitButton busy={busy} busyLabel="Saving…">
        Save and sign in
      </SubmitButton>
      <FormMessage error={error} />
    </form>
  )
}

export default NewPasswordForm
