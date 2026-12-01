import { useState } from 'react'

/** Settings sheet for adding and removing themes. */
export default function GrownUps({ themes, defaults, onChange, onClose }) {
  const [emoji, setEmoji] = useState('')
  const [name, setName] = useState('')

  const add = (e) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    if (themes.some((t) => t.name.toLowerCase() === trimmed.toLowerCase())) {
      setName('')
      return
    }
    onChange([{ emoji: emoji.trim() || '⭐', name: trimmed }, ...themes])
    setEmoji('')
    setName('')
  }

  const remove = (target) => {
    if (themes.length <= 1) return
    onChange(themes.filter((t) => t !== target))
  }

  const reset = () => {
    if (window.confirm('Put back the original 100 themes? Your changes will be lost.')) {
      onChange(defaults)
    }
  }

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Grown-ups settings"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-header">
          <h2>Themes ({themes.length})</h2>
          <button className="sheet-done" onClick={onClose}>
            Done
          </button>
        </div>

        <form className="add-form" onSubmit={add}>
          <input
            className="add-emoji"
            value={emoji}
            onChange={(e) => setEmoji(e.target.value)}
            placeholder="⭐"
            aria-label="Emoji"
            maxLength={8}
          />
          <input
            className="add-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New theme name"
            aria-label="Theme name"
            maxLength={40}
          />
          <button type="submit" className="add-button" disabled={!name.trim()}>
            Add
          </button>
        </form>

        <ul className="theme-list">
          {themes.map((t) => (
            <li key={t.name}>
              <span className="theme-emoji">{t.emoji}</span>
              <span className="theme-name">{t.name}</span>
              <button
                className="theme-remove"
                onClick={() => remove(t)}
                disabled={themes.length <= 1}
                aria-label={`Remove ${t.name}`}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>

        <button className="reset-button" onClick={reset}>
          Reset to the original 100
        </button>
      </div>
    </div>
  )
}
