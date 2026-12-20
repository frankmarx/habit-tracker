import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import HabitCard from './HabitCard.jsx'
import HabitFormModal from './HabitFormModal.jsx'
import NoteModal from './NoteModal.jsx'
import ProgressRing from './ProgressRing.jsx'
import HabitIcon from './HabitIcon.jsx'
import SegmentedControl from '../components/forms/SegmentedControl.jsx'
import FormMessage from '../components/forms/FormMessage.jsx'
import Toast from '../components/layout/Toast.jsx'
import Confetti from '../rewards/Confetti.jsx'
import { useHabits } from './useHabits.js'
import { useCelebration } from './useCelebration.js'
import { TABS, groupHabits, progress } from './habitList.js'
import './OverviewPage.css'

const todayLabel = () => new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())

// / : every habit as a card, grouped by cycle, with a progress ring. Tap a
// card for Done / Add note; the reward (burst, buzz, chime, toast with Undo,
// confetti when everything is done) is in useCelebration.
function OverviewPage() {
  const { habits, loading, error, complete, undo, save, remove } = useHabits()
  const { burst, toast, confetti, cheer, clearToast, endConfetti } = useCelebration()
  const [tab, setTab] = useState('current')
  const [revealedId, setRevealedId] = useState(null)
  const [editing, setEditing] = useState(undefined) // undefined = closed, null = new, habit = edit
  const [noting, setNoting] = useState(null)

  // A tap anywhere outside a card flips the open card back.
  useEffect(() => {
    if (!revealedId) return undefined
    const close = (event) => !event.target.closest('[data-habit-card]') && setRevealedId(null)
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [revealedId])

  if (loading) return <p className="muted page-message">Loading…</p>
  if (!habits) return <FormMessage error={error} />

  const groups = groupHabits(habits, tab)
  const counts = progress(habits)

  const handleComplete = (habit, note) => {
    cheer(habit, habits)
    return complete(habit.id, note)
  }

  return (
    <>
      <section className="overview-head">
        <div>
          <p className="overview-head__date">{todayLabel()}</p>
          <h1 className="overview-head__title">{counts.total > 0 && counts.done === counts.total ? 'All done 🎉' : 'Today'}</h1>
        </div>
        {counts.total > 0 && <ProgressRing done={counts.done} total={counts.total} />}
      </section>

      {habits.some((h) => h.status === 'archived') && (
        <SegmentedControl label="Show" value={tab} options={TABS} onChange={setTab} />
      )}

      <FormMessage error={error} />

      {habits.length === 0 && (
        <div className="empty">
          <HabitIcon name="grow" size={64} className="empty__icon" />
          <h2>Start your first habit</h2>
          <p className="muted">Pick something small you want to do every day, week or month.</p>
        </div>
      )}

      {groups.map((group) => (
        <section key={group.cycle} className="habit-group">
          <h2 className="habit-group__title">{group.label}</h2>
          <div className="habit-grid">
            {group.habits.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                revealed={revealedId === habit.id}
                burstKey={burst?.id === habit.id ? burst.key : null}
                onReveal={setRevealedId}
                onComplete={(h) => handleComplete(h).catch(() => {})}
                onAddNote={setNoting}
                onUndo={(h) => undo(h.id).catch(() => {})}
                onEdit={setEditing}
              />
            ))}
          </div>
        </section>
      ))}

      {tab === 'current' && !toast && (
        <button type="button" className="fab" aria-label="New habit" onClick={() => setEditing(null)}>
          <Plus size={26} strokeWidth={2.4} />
        </button>
      )}

      {editing !== undefined && (
        <HabitFormModal
          habit={editing}
          onSave={(values) => save(editing?.id ?? null, values)}
          onDelete={() => remove(editing.id)}
          onClose={() => setEditing(undefined)}
        />
      )}
      {noting && <NoteModal habit={noting} onSubmit={(note) => handleComplete(noting, note)} onClose={() => setNoting(null)} />}
      {toast && (
        <Toast
          key={toast.key}
          message={toast.message}
          actionLabel="Undo"
          onAction={() => {
            clearToast()
            undo(toast.habitId).catch(() => {})
          }}
          onClose={clearToast}
        />
      )}
      {confetti && <Confetti onDone={endConfetti} />}
    </>
  )
}

export default OverviewPage
