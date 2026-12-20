// A row of squares, one per recent period (30 days, 12 weeks or 12 months),
// oldest on the left; green = done. The current period is outlined.

const SPANS = { daily: 'last 30 days', weekly: 'last 12 weeks', monthly: 'last 12 months' }

const dateLabel = (start) =>
  new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${start}T00:00:00Z`))

function HistoryGrid({ history, cycle }) {
  const last = history.length - 1
  return (
    <div>
      <ol className={`history history--${cycle}`} aria-label={`History, ${SPANS[cycle]}`}>
        {history.map((period, i) => (
          <li
            key={period.start}
            className={['history__cell', period.done && 'history__cell--done', i === last && 'history__cell--now'].filter(Boolean).join(' ')}
            title={`${dateLabel(period.start)}: ${period.done ? 'done' : 'not done'}`}
          />
        ))}
      </ol>
      <p className="history__caption muted">{SPANS[cycle]}</p>
    </div>
  )
}

export default HistoryGrid
