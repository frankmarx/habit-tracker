import { useCallback, useState } from 'react'
import { celebrate } from '../rewards/celebrate.js'
import { streakLabel } from '../rewards/milestones.js'
import { progress } from './habitList.js'

const PRAISE = ['Nice!', 'Nailed it!', 'Done and done.', 'Keep it rolling!', 'One more down!', 'Look at you go!']

// The reward side of completing a habit: which card bursts, the toast (with
// Undo), and full-screen confetti when the last habit due is done. Call
// cheer(habit, habits) inside the tap, before saving, so the buzz and chime
// are allowed to play.
//   burst      { id, key } of the card to burst, or null
//   toast      { key, message, habitId } or null
//   confetti   true while the all-done confetti plays
export function useCelebration() {
  const [burst, setBurst] = useState(null)
  const [toast, setToast] = useState(null)
  const [confetti, setConfetti] = useState(false)

  const cheer = useCallback((habit, habits) => {
    if (habit.period.done) return // only a note change
    const streak = habit.period.streak + 1
    const counts = progress(habits)
    const kind = celebrate({ streak, allDone: counts.done + 1 === counts.total })
    const key = Date.now()

    setBurst({ id: habit.id, key })
    if (kind === 'allDone') setConfetti(true)
    const message =
      kind === 'allDone'
        ? 'All done! 🎉'
        : kind === 'milestone'
          ? `🔥 ${streakLabel(streak, habit.cycle)} in a row!`
          : PRAISE[Math.floor(Math.random() * PRAISE.length)]
    setToast({ key, message, habitId: habit.id })
  }, [])

  const clearToast = useCallback(() => setToast(null), [])
  const endConfetti = useCallback(() => setConfetti(false), [])

  return { burst, toast, confetti, cheer, clearToast, endConfetti }
}
