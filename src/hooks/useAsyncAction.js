import { useState } from 'react'

// Busy / error state for forms that call the backend or Cognito. run(task)
// clears the old error, sets busy while task runs, and shows the error's
// message if it throws. Returns true when the task finished without error.
export function useAsyncAction() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function run(task) {
    setError('')
    setBusy(true)
    try {
      await task()
      return true
    } catch (err) {
      setError(err.message)
      return false
    } finally {
      setBusy(false)
    }
  }

  return { busy, error, setError, run }
}
