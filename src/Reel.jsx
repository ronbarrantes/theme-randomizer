import { useLayoutEffect, useState } from 'react'

/**
 * One reel. `strip` is the list of items to scroll through; the reel starts showing
 * strip[1] and, when `spinId` changes, scrolls to strip[strip.length - 2] over `duration` ms.
 * The first and last items are only there so neighbors peek in above and below.
 */
export default function Reel({ strip, spinId, duration }) {
  // idle → reset (jump to start, no animation) → spinning (blurred) → slowing → landed (bounce)
  const [phase, setPhase] = useState('idle')

  useLayoutEffect(() => {
    if (!spinId) return
    // Must happen before paint so the new strip starts at the top without animating.
    // oxlint-disable-next-line react/set-state-in-effect
    setPhase('reset')
    let raf2
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setPhase('spinning'))
    })
    const t1 = setTimeout(() => setPhase('slowing'), duration * 0.7)
    const t2 = setTimeout(() => setPhase('landed'), duration)
    return () => {
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [spinId, duration])

  const moving = phase === 'spinning' || phase === 'slowing'
  const index = moving || phase === 'landed' ? strip.length - 2 : 1

  return (
    <div className={`reel is-${phase}`}>
      <div
        className="reel-strip"
        style={{
          '--index': index,
          transitionDuration: moving ? `${duration}ms` : '0ms',
        }}
      >
        {strip.map((item, i) => (
          <div className="reel-item" key={i}>
            <span className="reel-emoji">{item.emoji}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
