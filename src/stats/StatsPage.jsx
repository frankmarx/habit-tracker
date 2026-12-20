import { useCallback } from 'react'
import FormMessage from '../components/forms/FormMessage.jsx'
import HabitStatsCard from './HabitStatsCard.jsx'
import StatTile from './StatTile.jsx'
import StreakCount from './StreakCount.jsx'
import { useBackendData } from '../hooks/useBackendData.js'
import { getStats } from './statsApi.js'
import './StatsPage.css'

// /stats: a summary row (habits, best current streak, check-ins in total),
// then a card per habit with its streaks, rate and history grid. Archived
// habits are left out. The saved time zone shows at the bottom, so a wrong
// one is easy to spot.
function StatsPage() {
  const { data, error, loading } = useBackendData(useCallback((signal) => getStats(signal), []))

  if (loading) return <p className="muted page-message">Loading…</p>
  if (!data) return <FormMessage error={error} />

  const { habits, timezone } = data
  const bestNow = habits.reduce((best, h) => (h.currentStreak > best.currentStreak ? h : best), { currentStreak: 0 })
  const total = habits.reduce((sum, h) => sum + h.total, 0)

  return (
    <>
      <h1 className="page-title">Stats</h1>
      <FormMessage error={error} />

      {habits.length === 0 ? (
        <p className="muted page-message">Stats show up here once you have a habit.</p>
      ) : (
        <>
          <div className="stat-tiles">
            <StatTile value={habits.length} label={habits.length === 1 ? 'Habit' : 'Habits'} />
            <StatTile value={<StreakCount value={bestNow.currentStreak} />} label={bestNow.title ? `Top streak · ${bestNow.title}` : 'Top streak'} />
            <StatTile value={total} label="Check-ins" />
          </div>
          <div className="stats-list">
            {habits.map((habit) => (
              <HabitStatsCard key={habit.id} habit={habit} />
            ))}
          </div>
        </>
      )}

      <p className="stats-zone muted">Days reset at midnight in {timezone.replace(/_/g, ' ')}.</p>
    </>
  )
}

export default StatsPage
