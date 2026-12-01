import { useState } from 'react'

const COLORS = ['#ff4f8b', '#ffcc00', '#2ec4b6', '#4d7cff', '#ff8a3d', '#a66cff', '#7bd85b']
const PIECES = 70

function makePieces() {
  return Array.from({ length: PIECES }, (_, i) => ({
    left: Math.random() * 100,
    delay: Math.random() * 0.6,
    duration: 2.2 + Math.random() * 1.8,
    drift: (Math.random() - 0.5) * 40,
    spin: (Math.random() < 0.5 ? -1 : 1) * (360 + Math.random() * 720),
    color: COLORS[i % COLORS.length],
    round: Math.random() < 0.35,
    size: 0.6 + Math.random() * 0.7,
  }))
}

export default function Confetti() {
  const [pieces] = useState(makePieces)

  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          className={`confetti-piece ${p.round ? 'is-round' : ''}`}
          style={{
            left: `${p.left}%`,
            background: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            '--drift': `${p.drift}vw`,
            '--spin': `${p.spin}deg`,
            '--size': p.size,
          }}
        />
      ))}
    </div>
  )
}
