import { useRef, useState } from 'react'

const TRIGGER_AT = 0.6 // fraction of the full pull needed to start a spin
const TAP_MAX_MOVE = 8 // px: less movement than this counts as a tap

/**
 * A slot machine lever. Drag the knob down (or just tap it) to pull.
 * `pull` goes from 0 (upright) to 1 (all the way down).
 */
export default function Lever({ disabled, onPull, onGrab }) {
  const [pull, setPull] = useState(0)
  const [dragging, setDragging] = useState(false)
  const drag = useRef(null)
  const rodRef = useRef(null)
  const busy = useRef(false)

  const release = (shouldTrigger) => {
    setDragging(false)
    setPull(0)
    if (shouldTrigger) onPull()
  }

  const handleDown = (e) => {
    if (disabled || busy.current) return
    e.preventDefault()
    onGrab?.()
    e.currentTarget.setPointerCapture?.(e.pointerId)
    drag.current = {
      id: e.pointerId,
      startY: e.clientY,
      rodPx: rodRef.current?.getBoundingClientRect().height || 100,
      moved: 0,
      triggered: false,
    }
    setDragging(true)
  }

  const handleMove = (e) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const dy = e.clientY - d.startY
    d.moved = Math.max(d.moved, Math.abs(dy))
    // The knob travels two rod lengths (from straight up to straight down).
    const p = Math.min(1, Math.max(0, dy / (d.rodPx * 2)))
    setPull(p)
    if (p >= 0.98 && !d.triggered) {
      // Pulled all the way: fire right away, like a real machine.
      d.triggered = true
      drag.current = null
      release(true)
    }
  }

  const handleUp = (e) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    if (d.moved < TAP_MAX_MOVE) {
      // A tap: play a full pull animation, then spin.
      busy.current = true
      setDragging(false)
      setPull(1)
      setTimeout(() => {
        busy.current = false
        release(true)
      }, 260)
      return
    }
    release(pull >= TRIGGER_AT)
  }

  const handleCancel = () => {
    drag.current = null
    release(false)
  }

  return (
    <div
      className={`lever ${disabled ? 'is-disabled' : ''} ${dragging ? 'is-dragging' : ''}`}
      style={{ '--pull': pull }}
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={handleCancel}
      role="button"
      aria-label="Pull the lever to spin"
      aria-disabled={disabled}
      tabIndex={0}
      onKeyDown={(e) => {
        if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault()
          onGrab?.()
          onPull()
        }
      }}
    >
      <div className="lever-slot" />
      <div className="lever-rod" ref={rodRef} />
      <div className="lever-knob" />
      <div className="lever-mount" />
      {!disabled && pull === 0 && <div className="lever-hint">⬇</div>}
    </div>
  )
}
