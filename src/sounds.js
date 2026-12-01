// Tiny synthesized sound effects using the Web Audio API (no audio files needed).
// iOS only allows audio after a user gesture, so call unlockAudio() from a touch handler.

let ctx = null

export function unlockAudio() {
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    ctx = new AudioCtx()
  }
  if (ctx.state === 'suspended') ctx.resume()
  // Play a silent buffer: older iOS needs this to fully unlock audio.
  const buffer = ctx.createBuffer(1, 1, 22050)
  const src = ctx.createBufferSource()
  src.buffer = buffer
  src.connect(ctx.destination)
  src.start(0)
}

function tone({ freq, type = 'sine', duration = 0.1, volume = 0.2, delay = 0, slideTo }) {
  if (!ctx) return
  const t = ctx.currentTime + delay
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t)
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + duration)
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  osc.connect(gain).connect(ctx.destination)
  osc.start(t)
  osc.stop(t + duration + 0.02)
}

export const sounds = {
  tick() {
    tone({ freq: 900 + Math.random() * 200, type: 'square', duration: 0.03, volume: 0.05 })
  },
  leverPull() {
    tone({ freq: 220, type: 'sawtooth', duration: 0.25, volume: 0.08, slideTo: 90 })
  },
  leverReturn() {
    tone({ freq: 160, type: 'triangle', duration: 0.12, volume: 0.12, slideTo: 320 })
  },
  reelStop() {
    tone({ freq: 140, type: 'triangle', duration: 0.12, volume: 0.25 })
    tone({ freq: 70, type: 'sine', duration: 0.15, volume: 0.25 })
  },
  win() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5]
    notes.forEach((freq, i) => {
      tone({ freq, type: 'square', duration: 0.16, volume: 0.07, delay: i * 0.11 })
      tone({ freq: freq / 2, type: 'triangle', duration: 0.16, volume: 0.1, delay: i * 0.11 })
    })
  },
}

export function speak(text) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.rate = 0.9
  utterance.pitch = 1.2
  window.speechSynthesis.speak(utterance)
}
