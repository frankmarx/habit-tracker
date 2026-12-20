import './AppLogo.css'

// The app's mark: one arrow running round a circle, for habits as a cycle
// that keeps going (the "rotate-cw" line icon on a green circle).
// public/favicon.svg and the home screen icons draw the same shape.
function AppLogo({ size = 30 }) {
  return (
    <svg className="app-logo" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="12" className="app-logo__bg" />
      <g className="app-logo__arrow" transform="translate(4.56 4.56) scale(0.62)">
        <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
        <path d="M21 3v5h-5" />
      </g>
    </svg>
  )
}

export default AppLogo
