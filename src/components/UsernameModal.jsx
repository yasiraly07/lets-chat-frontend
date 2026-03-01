import { useState, useEffect, useRef } from 'react'

const USERNAME_RE = /^[\w\- ]{1,32}$/

export default function UsernameModal({ onConfirm, error }) {
  const [name, setName] = useState('')
  const [localError, setLocalError] = useState('')
  const inputRef = useRef(null)

  useEffect(() => { inputRef.current?.focus() }, [])

  function validate(value) {
    if (!value) return ''
    if (value.length > 32) return 'Max 32 characters'
    if (!USERNAME_RE.test(value)) return 'Letters, digits, spaces, hyphens, or underscores only'
    return ''
  }

  function handleChange(e) {
    const v = e.target.value
    setName(v)
    setLocalError(validate(v))
  }

  function handleSubmit(e) {
    e.preventDefault()
    const trimmed = name.trim()
    const err = validate(trimmed)
    if (err || !trimmed) {
      setLocalError(err || 'Username is required')
      return
    }
    onConfirm(trimmed)
  }

  const displayError = error || localError
  const isValid = name.trim() && !localError

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-base/90 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm bg-surface border border-border rounded-2xl p-6 sm:p-8 animate-slide-in shadow-2xl shadow-black/60">
        <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-accent/10 border border-accent/20 mb-5 mx-auto">
          <svg viewBox="0 0 24 24" className="w-6 h-6 text-accent fill-current">
            <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
          </svg>
        </div>
        <h2 className="text-xl font-bold text-center text-primary mb-1">Choose a Username</h2>
        <p className="text-muted text-sm text-center mb-6">This is how others will see you in the chat.</p>

        {displayError && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl px-4 py-2.5 mb-4 text-center">
            {displayError}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="relative mb-4">
            <input
              ref={inputRef}
              value={name}
              onChange={handleChange}
              placeholder="Your username…"
              maxLength={32}
              className={`w-full bg-elevated border rounded-xl px-4 py-3 text-primary placeholder-muted text-sm focus:outline-none transition-colors ${
                localError ? 'border-red-500/50 focus:border-red-500/60' : 'border-border focus:border-accent/60'
              }`}
            />
            {name && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-subtle">
                {name.length}/32
              </span>
            )}
          </div>
          <button
            type="submit"
            disabled={!isValid}
            className="w-full py-3 rounded-xl bg-accent hover:bg-accent-dim active:scale-[0.98] text-white font-semibold text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Enter Chat
          </button>
        </form>

        <p className="text-muted text-[11px] text-center mt-4">
          Letters, digits, spaces, hyphens &amp; underscores
        </p>
      </div>
    </div>
  )
}
