import Burst from '../rewards/Burst.jsx'
import { streakLabel } from '../rewards/milestones.js'
import './HabitCard.css'

// One habit on the overview. Tapping an active card flips it over to two
// choices: a green "Done" and a neutral "Add note" (opens NoteModal). A
// done card flips to "Undo" and "Note", so an accidental tap is one more tap
// to fix. Paused and archived cards open the edit popup instead. The ⋯
// button always opens the edit popup.
//   revealed       this card is flipped (only one at a time; the page decides)
//   burstKey       changes on each completion to replay the burst
function HabitCard({ habit, revealed, burstKey, onReveal, onComplete, onAddNote, onUndo, onEdit }) {
  const { period, status } = habit
  const active = status === 'active'
  const done = active && period.done
  const classes = ['habit-card', done && 'habit-card--done', !active && 'habit-card--inactive', revealed && 'habit-card--revealed', done && burstKey && 'habit-card--celebrating']

  const act = (handler) => (event) => {
    event.stopPropagation()
    onReveal(null)
    handler(habit)
  }

  return (
    <div className={classes.filter(Boolean).join(' ')} data-habit-card>
      <div className="habit-card__inner">
        <button
          type="button"
          className="habit-card__face habit-card__front"
          aria-label={`${habit.title}, ${done ? 'done' : active ? 'not done yet' : status}`}
          aria-expanded={active ? revealed : undefined}
          tabIndex={revealed ? -1 : 0}
          onClick={() => (active ? onReveal(habit.id) : onEdit(habit))}
        >
          <span className="habit-card__icon" key={done ? 'done' : 'todo'}>
            {habit.icon}
          </span>
          <span className="habit-card__title">{habit.title}</span>
          <span className="habit-card__meta">
            {!active && <span className="habit-card__status">{status === 'paused' ? 'Paused' : 'Archived'}</span>}
            {active && period.streak > 0 && (
              <span className="habit-card__streak" key={period.streak} title={`Streak: ${streakLabel(period.streak, habit.cycle)}`}>
                🔥 {period.streak}
              </span>
            )}
            {done && period.note && (
              <span className="habit-card__note-mark" title="Has a note">
                📝
              </span>
            )}
          </span>
          {done && (
            <svg key={burstKey ?? 'static'} className="habit-card__check" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="11" />
              <path d="M7 12.5l3.2 3.2L17 9" />
            </svg>
          )}
        </button>

        <div className="habit-card__face habit-card__back" aria-hidden={!revealed}>
          {done ? (
            <>
              <button type="button" className="habit-card__choice habit-card__choice--neutral" tabIndex={revealed ? 0 : -1} onClick={act(onUndo)}>
                ↶ Undo
              </button>
              <button type="button" className="habit-card__choice habit-card__choice--neutral" tabIndex={revealed ? 0 : -1} onClick={act(onAddNote)}>
                ✎ {period.note ? 'Edit note' : 'Add note'}
              </button>
            </>
          ) : (
            <>
              <button type="button" className="habit-card__choice habit-card__choice--done" tabIndex={revealed ? 0 : -1} onClick={act(onComplete)}>
                ✓ Done
              </button>
              <button type="button" className="habit-card__choice habit-card__choice--neutral" tabIndex={revealed ? 0 : -1} onClick={act(onAddNote)}>
                ✎ Add note
              </button>
            </>
          )}
        </div>
      </div>

      <button
        type="button"
        className="habit-card__more"
        aria-label={`Edit ${habit.title}`}
        onClick={(event) => {
          event.stopPropagation()
          onReveal(null)
          onEdit(habit)
        }}
      >
        ⋯
      </button>
      {burstKey && <Burst key={burstKey} />}
    </div>
  )
}

export default HabitCard
