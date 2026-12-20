import { useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import TextField from '../components/forms/TextField.jsx'
import SubmitButton from '../components/forms/SubmitButton.jsx'
import FormMessage from '../components/forms/FormMessage.jsx'
import NewPasswordForm from './NewPasswordForm.jsx'
import { useAsyncAction } from '../hooks/useAsyncAction.js'
import { useAuth } from './useAuth.js'
import { cognitoConfigured, signIn } from './cognito.js'
import './SignInPage.css'

// Only same-site paths, so ?next= can't send anyone off the site.
const safeNext = (value) => (value?.startsWith('/') && !value.startsWith('//') ? value : '/')

// /sign-in: email + password, then on to ?next= or the overview. There's no
// sign-up; Gus creates accounts in Cognito. A new account's first sign-in
// (temporary password) goes on to "Set a new password".
function SignInPage() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const [searchParams] = useSearchParams()
  const { refresh } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [challenge, setChallenge] = useState(null)
  const { busy, error, run } = useAsyncAction()
  const next = safeNext(searchParams.get('next'))

  async function finish() {
    await refresh()
    navigate(next, { replace: true })
  }

  function handleSubmit(event) {
    event.preventDefault()
    run(async () => {
      const result = await signIn(form)
      if (result?.challenge) setChallenge(result)
      else await finish()
    })
  }

  return (
    <main className="sign-in">
      <div className="sign-in__card">
        <div className="sign-in__logo" aria-hidden="true">
          ✓
        </div>
        <h1 className="sign-in__title">{challenge ? 'Set a new password' : 'Habits'}</h1>

        {challenge ? (
          <NewPasswordForm email={form.email} challenge={challenge} onDone={finish} />
        ) : (
          <form className="stack" onSubmit={handleSubmit}>
            <FormMessage notice={state?.notice} />
            <TextField
              id="sign-in-email"
              label="Email"
              type="email"
              value={form.email}
              onChange={(email) => setForm((f) => ({ ...f, email }))}
              autoComplete="username"
              autoCapitalize="none"
              required
            />
            <TextField
              id="sign-in-password"
              label="Password"
              type="password"
              value={form.password}
              onChange={(password) => setForm((f) => ({ ...f, password }))}
              autoComplete="current-password"
              required
            />
            <SubmitButton busy={busy} busyLabel="Signing in…" disabled={!cognitoConfigured}>
              Sign in
            </SubmitButton>
            <FormMessage error={error || (cognitoConfigured ? '' : 'Accounts are not set up yet (Cognito IDs are blank).')} />
          </form>
        )}
      </div>
    </main>
  )
}

export default SignInPage
