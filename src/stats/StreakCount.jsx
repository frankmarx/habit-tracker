import { RotateCw } from 'lucide-react'
import './StreakCount.css'

// A streak number with the app's circular arrow in front of it (habits as
// a cycle that keeps going), used wherever the stats page shows a streak.
function StreakCount({ value }) {
  return (
    <span className="streak-count">
      <RotateCw className="streak-count__icon" size="0.8em" strokeWidth={2.8} aria-hidden="true" />
      {value}
    </span>
  )
}

export default StreakCount
