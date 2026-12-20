import './rewards.css'

const COLORS = ['#facc15', '#22c55e', '#38bdf8', '#f472b6', '#a78bfa', '#fb923c']
const COUNT = 18

// A ring of little dots that fly out of a card when it's completed. Pure
// CSS: each dot gets its angle and distance as custom properties. Mounted
// fresh for each completion (new `key`), it plays once and stays invisible.
function Burst() {
  const dots = Array.from({ length: COUNT }, (_, i) => {
    const angle = (360 / COUNT) * i + (i % 2 ? 8 : -8)
    const distance = 90 + (i % 3) * 18
    return (
      <span
        key={i}
        className="burst__dot"
        style={{ '--angle': `${angle}deg`, '--distance': `${distance}px`, '--color': COLORS[i % COLORS.length] }}
      />
    )
  })
  return (
    <span className="burst" aria-hidden="true">
      {dots}
    </span>
  )
}

export default Burst
