import { useState } from 'react'
import Modal from '../components/modals/Modal.jsx'
import TextField from '../components/forms/TextField.jsx'
import SubmitButton from '../components/forms/SubmitButton.jsx'
import FormMessage from '../components/forms/FormMessage.jsx'
import { NOTE_MAX } from '../../backend/src/habits/habitOptions.mjs'
import { useAsyncAction } from '../hooks/useAsyncAction.js'

// "Add note" popup: a note for this period's check-in, then one button that
// marks the habit done with it (or saves the note, if it's already done).
// onSubmit(note) does the saving and celebrating; this closes on success.
function NoteModal({ habit, onSubmit, onClose }) {
  const [note, setNote] = useState(habit.period.note ?? '')
  const { busy, error, run } = useAsyncAction()
  const alreadyDone = habit.period.done

  async function handleSubmit(event) {
    event.preventDefault()
    if (await run(() => onSubmit(note.trim()))) onClose()
  }

  return (
    <Modal title={`${habit.icon} ${habit.title}`} onClose={onClose}>
      <form className="stack" onSubmit={handleSubmit}>
        <TextField
          id="habit-note"
          label="Note"
          multiline
          rows={4}
          maxLength={NOTE_MAX}
          placeholder="How did it go?"
          value={note}
          onChange={setNote}
          data-autofocus
        />
        <SubmitButton busy={busy} busyLabel="Saving…" className={alreadyDone ? '' : 'btn--done'} disabled={alreadyDone && !note.trim()}>
          {alreadyDone ? 'Save note' : '✓ Mark complete'}
        </SubmitButton>
        <FormMessage error={error} />
      </form>
    </Modal>
  )
}

export default NoteModal
