import { useCallback, useEffect, useRef, useState } from 'react'
import Lever from './Lever.jsx'
import Reel from './Reel.jsx'
import Confetti from './Confetti.jsx'
import GrownUps from './GrownUps.jsx'
import { DEFAULT_THEMES } from './themes.js'
import { sounds, speak, unlockAudio } from './sounds.js'

const REEL_COUNT = 3
const STORAGE_THEMES = 'theme-randomizer:themes'
const STORAGE_SOUND = 'theme-randomizer:sound'
const BULB_COUNT = 12

const randomOf = (list) => list[Math.floor(Math.random() * list.length)]

function loadThemes() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_THEMES))
    if (Array.isArray(saved) && saved.length > 0) return saved
  } catch {
    // Storage blocked or bad data: fall back to the defaults.
  }
  return DEFAULT_THEMES
}

function loadSound() {
  try {
    return localStorage.getItem(STORAGE_SOUND) !== 'off'
  } catch {
    return true
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Ignore: the app still works, it just won't remember.
  }
}

function initialStrips(themes) {
  return Array.from({ length: REEL_COUNT }, () => [
    randomOf(themes),
    randomOf(themes),
    randomOf(themes),
  ])
}

export default function App() {
  const [themes, setThemes] = useState(loadThemes)
  const [soundOn, setSoundOn] = useState(loadSound)
  const [strips, setStrips] = useState(() => initialStrips(themes))
  const [durations, setDurations] = useState([0, 0, 0])
  const [spinId, setSpinId] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [result, setResult] = useState(null)
  const [celebrate, setCelebrate] = useState(0)
  const [showGrownUps, setShowGrownUps] = useState(false)

  const timers = useRef([])
  const soundRef = useRef(soundOn)
  useEffect(() => {
    soundRef.current = soundOn
  }, [soundOn])
  const play = (name) => soundRef.current && sounds[name]()

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const spin = useCallback(() => {
    if (spinning || themes.length === 0) return
    unlockAudio()
    if (soundRef.current) sounds.leverPull()
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()

    // Pick the winner, avoiding the same theme twice in a row when possible.
    const choices = themes.length > 1 && result
      ? themes.filter((t) => t.name !== result.name)
      : themes
    const winner = randomOf(choices)

    const newDurations = []
    const newStrips = strips.map((oldStrip, i) => {
      const current = oldStrip[oldStrip.length - 2]
      const fillerCount = 20 + i * 8
      const fillers = Array.from({ length: fillerCount }, () => randomOf(themes))
      newDurations.push(1700 + i * 600)
      return [oldStrip[oldStrip.length - 3] ?? randomOf(themes), current, ...fillers, winner, randomOf(themes)]
    })

    timers.current.forEach(clearTimeout)
    timers.current = []
    setResult(null)
    setStrips(newStrips)
    setDurations(newDurations)
    setSpinId((id) => id + 1)
    setSpinning(true)

    // Ticking that slows down as the reels slow down.
    const total = Math.max(...newDurations)
    let elapsed = 0
    const tick = () => {
      play('tick')
      const progress = elapsed / total
      const gap = 45 + progress * progress * 220
      elapsed += gap
      if (elapsed < total - 150) timers.current.push(setTimeout(tick, gap))
    }
    timers.current.push(setTimeout(tick, 120))

    newDurations.forEach((d) => {
      timers.current.push(setTimeout(() => play('reelStop'), d))
    })

    timers.current.push(
      setTimeout(() => {
        setSpinning(false)
        setResult(winner)
        setCelebrate((c) => c + 1)
        play('win')
        if (soundRef.current) {
          timers.current.push(setTimeout(() => speak(`${winner.name}!`), 750))
        }
      }, total + 250),
    )
  }, [spinning, themes, strips, result])

  const toggleSound = () => {
    unlockAudio()
    const next = !soundOn
    setSoundOn(next)
    save(STORAGE_SOUND, next ? 'on' : 'off')
    if (!next && 'speechSynthesis' in window) window.speechSynthesis.cancel()
  }

  const updateThemes = (next) => {
    setThemes(next)
    if (next === DEFAULT_THEMES) {
      try {
        localStorage.removeItem(STORAGE_THEMES)
      } catch {
        // ignore
      }
    } else {
      save(STORAGE_THEMES, JSON.stringify(next))
    }
  }

  const machineState = spinning ? 'is-spinning' : result ? 'is-winner' : ''

  return (
    <div className="app">
      <header className="topbar">
        <button
          className="icon-button"
          onClick={toggleSound}
          aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}
        >
          {soundOn ? '🔊' : '🔇'}
        </button>
        <HoldButton onHold={() => setShowGrownUps(true)} disabled={spinning} />
      </header>

      <main className={`machine-wrap ${machineState}`}>
        <div className="machine">
          <div className="marquee">
            <div className="bulbs" aria-hidden="true">
              {Array.from({ length: BULB_COUNT }, (_, i) => (
                <span key={i} className="bulb" style={{ '--i': i }} />
              ))}
            </div>
            <h1 className="marquee-title">
              <span>Theme</span>
              <span>Randomizer</span>
            </h1>
          </div>

          <div className="cabinet">
            <div className="reel-window">
              {strips.map((strip, i) => (
                <Reel key={i} strip={strip} spinId={spinId} duration={durations[i]} />
              ))}
              <div className="payline" aria-hidden="true" />
            </div>

            <div className="result" aria-live="polite">
              {result ? (
                <button
                  key={celebrate}
                  className="result-card"
                  onClick={() => {
                    unlockAudio()
                    speak(result.name)
                  }}
                  aria-label={`${result.name}. Tap to hear it again.`}
                >
                  <span className="result-emoji">{result.emoji}</span>
                  <span className="result-name">{result.name}</span>
                  <span className="result-say">🗣️ tap to hear it</span>
                </button>
              ) : (
                <p className="result-placeholder">
                  {spinning ? 'Spinning…' : 'Pull the lever!'}
                </p>
              )}
            </div>

            <button className="spin-button" onClick={spin} disabled={spinning}>
              {spinning ? '✨ ✨ ✨' : 'SPIN!'}
            </button>
          </div>
          <div className="machine-base" />
        </div>

        <div className="lever-area">
          <Lever disabled={spinning} onPull={spin} onGrab={unlockAudio} />
        </div>
      </main>

      {celebrate > 0 && !spinning && <Confetti key={celebrate} />}

      {showGrownUps && (
        <GrownUps
          themes={themes}
          defaults={DEFAULT_THEMES}
          onChange={updateThemes}
          onClose={() => setShowGrownUps(false)}
        />
      )}
    </div>
  )
}

/** A button that only fires after being held down, to keep little fingers out of settings. */
function HoldButton({ onHold, disabled }) {
  const timer = useRef(null)
  const [holding, setHolding] = useState(false)

  const start = (e) => {
    if (disabled) return
    e.preventDefault()
    setHolding(true)
    timer.current = setTimeout(() => {
      setHolding(false)
      onHold()
    }, 1200)
  }
  const stop = () => {
    clearTimeout(timer.current)
    setHolding(false)
  }

  return (
    <button
      className={`hold-button ${holding ? 'is-holding' : ''}`}
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => e.key === 'Enter' && onHold()}
      disabled={disabled}
    >
      <span className="hold-fill" />
      <span className="hold-label">⚙️ Grown-ups: hold</span>
    </button>
  )
}
