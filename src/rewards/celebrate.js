import { tapHaptic } from './haptics.js'
import { playChime } from './sound.js'
import { isMilestone } from './milestones.js'

// Everything that fires the moment a habit is marked done, in one call so
// every completion feels the same: a buzz, a chime, and (from the caller)
// the card's burst animation. Returns which reward to show:
//   'allDone'    the last habit due right now was just finished
//   'milestone'  the streak just hit 3, 7, 14, 30... periods
//   'done'       a plain completion
export function celebrate({ streak, allDone }) {
  const kind = allDone ? 'allDone' : isMilestone(streak) ? 'milestone' : 'done'
  tapHaptic(kind === 'done' ? 12 : [12, 60, 18])
  playChime(kind)
  return kind
}
