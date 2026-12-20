import { useState } from 'react'
import Modal from '../components/modals/Modal.jsx'
import ConfirmModal from '../components/modals/ConfirmModal.jsx'
import TextField from '../components/forms/TextField.jsx'
import SubmitButton from '../components/forms/SubmitButton.jsx'
import FormMessage from '../components/forms/FormMessage.jsx'
import SegmentedControl from '../components/forms/SegmentedControl.jsx'
import IconPicker from './IconPicker.jsx'
import { useAsyncAction } from '../hooks/useAsyncAction.js'
import {
  CYCLES,
  CYCLE_LABELS,
  DESCRIPTION_MAX,
  ICONS,
  STATUSES,
  STATUS_LABELS,
  TITLE_MAX,
} from '../../backend/src/habits/habitOptions.mjs'

const cycleOptions = CYCLES.map((value) => ({ value, label: CYCLE_LABELS[value] }))
const statusOptions = STATUSES.map((value) => ({ value, label: STATUS_LABELS[value] }))

// New habit / edit habit popup. habit = null creates one. onSave(values)
// saves; onDelete (edit only) deletes after a confirm, offered once the
// habit is archived so it can't happen by accident.
function HabitFormModal({ habit, onSave, onDelete, onClose }) {
  const editing = Boolean(habit)
  const [form, setForm] = useState({
    title: habit?.title ?? '',
    description: habit?.description ?? '',
    icon: habit?.icon ?? ICONS[0],
    cycle: habit?.cycle ?? 'daily',
    status: habit?.status ?? 'active',
  })
  const [confirmDelete, setConfirmDelete] = useState(false)
  const { busy, error, run } = useAsyncAction()
  const update = (patch) => setForm((current) => ({ ...current, ...patch }))

  async function handleSubmit(event) {
    event.preventDefault()
    const values = editing ? form : { title: form.title, description: form.description, icon: form.icon, cycle: form.cycle }
    if (await run(() => onSave(values))) onClose()
  }

  if (confirmDelete) {
    return (
      <ConfirmModal
        title="Delete this habit?"
        text={`"${habit.title}" and its whole history will be gone for good.`}
        confirmLabel="Delete forever"
        danger
        busy={busy}
        onConfirm={async () => {
          if (await run(onDelete)) onClose()
        }}
        onClose={() => setConfirmDelete(false)}
      />
    )
  }

  return (
    <Modal title={editing ? 'Edit habit' : 'New habit'} onClose={onClose}>
      <form className="stack" onSubmit={handleSubmit}>
        <TextField
          id="habit-title"
          label="Title"
          value={form.title}
          onChange={(title) => update({ title })}
          maxLength={TITLE_MAX}
          placeholder="Drink water"
          required
          data-autofocus={editing ? undefined : true}
        />
        <TextField
          id="habit-description"
          label="Description"
          multiline
          rows={2}
          value={form.description}
          onChange={(description) => update({ description })}
          maxLength={DESCRIPTION_MAX}
          placeholder="Optional"
        />
        <IconPicker value={form.icon} onChange={(icon) => update({ icon })} />
        <div className="field">
          <span className="field__label">Repeats</span>
          <SegmentedControl label="Repeats" value={form.cycle} options={cycleOptions} onChange={(cycle) => update({ cycle })} />
        </div>
        {editing && (
          <div className="field">
            <span className="field__label">Status</span>
            <SegmentedControl label="Status" value={form.status} options={statusOptions} onChange={(status) => update({ status })} />
          </div>
        )}
        <SubmitButton busy={busy} busyLabel="Saving…">
          {editing ? 'Save' : 'Create habit'}
        </SubmitButton>
        {editing && habit.status === 'archived' && (
          <button type="button" className="btn btn--block btn--plain btn--danger-text" onClick={() => setConfirmDelete(true)}>
            Delete habit
          </button>
        )}
        <FormMessage error={error} />
      </form>
    </Modal>
  )
}

export default HabitFormModal
