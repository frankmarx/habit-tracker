// One number with a label under it, in the stats summary row.
function StatTile({ value, label }) {
  return (
    <div className="stat-tile">
      <span className="stat-tile__value">{value}</span>
      <span className="stat-tile__label">{label}</span>
    </div>
  )
}

export default StatTile
