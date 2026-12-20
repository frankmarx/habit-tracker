import './ProgressRing.css'

// "3 of 5" ring at the top of the overview. It fills as habits are done and
// turns green, with a little bounce, once everything due is done.
function ProgressRing({ done, total }) {
  const radius = 26
  const circumference = 2 * Math.PI * radius
  const share = total ? done / total : 0
  const complete = total > 0 && done === total

  return (
    <div className={`progress-ring${complete ? ' progress-ring--complete' : ''}`} role="img" aria-label={`${done} of ${total} done`}>
      <svg viewBox="0 0 64 64">
        <circle className="progress-ring__track" cx="32" cy="32" r={radius} />
        <circle
          className="progress-ring__fill"
          cx="32"
          cy="32"
          r={radius}
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - share)}
        />
      </svg>
      <span className="progress-ring__label" key={done}>
        {complete ? '✓' : `${done}/${total}`}
      </span>
    </div>
  )
}

export default ProgressRing
