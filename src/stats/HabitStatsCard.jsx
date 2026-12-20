import HistoryGrid from './HistoryGrid.jsx'
import HabitIcon from '../habits/HabitIcon.jsx'
import StreakCount from './StreakCount.jsx'
import { streakLabel } from '../rewards/milestones.js'
import { CYCLE_LABELS } from '../../backend/src/habits/habitOptions.mjs'

// One habit's stats: current and best streak, completion rate over the
// history shown, and the history grid.
function HabitStatsCard({ habit }) {
  const rate = habit.rate === null ? '–' : `${Math.round(habit.rate * 100)}%`

  return (
    <article className={`stats-card${habit.status === 'paused' ? ' stats-card--paused' : ''}`}>
      <header className="stats-card__head">
        <HabitIcon name={habit.icon} size={40} />
        <div>
          <h2 className="stats-card__title">{habit.title}</h2>
          <p className="stats-card__cycle muted">
            {CYCLE_LABELS[habit.cycle]}
            {habit.status === 'paused' && ' · Paused'}
          </p>
        </div>
      </header>

      <dl className="stats-card__numbers">
        <div>
          <dt>Streak</dt>
          <dd>
            <StreakCount value={habit.currentStreak} />
          </dd>
        </div>
        <div>
          <dt>Best</dt>
          <dd title={streakLabel(habit.bestStreak, habit.cycle)}>{habit.bestStreak}</dd>
        </div>
        <div>
          <dt>Rate</dt>
          <dd>{rate}</dd>
        </div>
      </dl>

      <HistoryGrid history={habit.history} cycle={habit.cycle} />
    </article>
  )
}

export default HabitStatsCard
