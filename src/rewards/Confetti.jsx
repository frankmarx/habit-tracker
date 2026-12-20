import { useEffect, useRef } from 'react'
import './rewards.css'

const COLORS = ['#22c55e', '#facc15', '#38bdf8', '#f472b6', '#a78bfa', '#fb923c']

// Full-screen confetti for "all done", drawn on a canvas for about two
// seconds, then onDone. Skipped (onDone right away) when the phone asks for
// reduced motion.
function Confetti({ onDone }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onDone()
      return undefined
    }
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const scale = window.devicePixelRatio || 1
    const width = window.innerWidth
    const height = window.innerHeight
    canvas.width = width * scale
    canvas.height = height * scale
    ctx.scale(scale, scale)

    const pieces = Array.from({ length: 140 }, () => ({
      x: width / 2 + (Math.random() - 0.5) * 80,
      y: height * 0.45,
      vx: (Math.random() - 0.5) * 14,
      vy: -8 - Math.random() * 10,
      size: 5 + Math.random() * 6,
      spin: Math.random() * Math.PI,
      spinSpeed: (Math.random() - 0.5) * 0.4,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    }))

    const start = performance.now()
    let frame
    function draw(now) {
      const elapsed = now - start
      ctx.clearRect(0, 0, width, height)
      ctx.globalAlpha = Math.max(0, 1 - Math.max(0, elapsed - 1400) / 600)
      for (const p of pieces) {
        p.vy += 0.35
        p.vx *= 0.985
        p.x += p.vx
        p.y += p.vy
        p.spin += p.spinSpeed
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.spin)
        ctx.fillStyle = p.color
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2)
        ctx.restore()
      }
      if (elapsed < 2000) frame = requestAnimationFrame(draw)
      else onDone()
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [onDone])

  return <canvas ref={canvasRef} className="confetti" aria-hidden="true" />
}

export default Confetti
