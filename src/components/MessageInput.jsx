import { useState, useRef, useEffect } from 'react'

function SendIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] fill-white">
      <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
    </svg>
  )
}

export default function MessageInput({ onSend, onTyping, disabled, rateLimited }) {
  const [text, setText] = useState('')
  const textareaRef   = useRef(null)
  const typingTimeout = useRef(null)
  const MAX = 2000

  // Auto-grow: recalculate height whenever text changes
  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    const maxH = 160
    if (el.scrollHeight > maxH) {
      el.style.height = maxH + 'px'
      el.style.overflowY = 'auto'
    } else {
      el.style.height = el.scrollHeight + 'px'
      el.style.overflowY = 'hidden'
    }
  }, [text])

  // Auto-focus on mount (desktop)
  useEffect(() => {
    if (window.innerWidth >= 768 && !disabled) {
      textareaRef.current?.focus()
    }
  }, [disabled])

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submit()
    }
  }

  function handleChange(e) {
    const val = e.target.value
    if (val.length > MAX) return          // hard cap
    setText(val)
    if (onTyping) {
      clearTimeout(typingTimeout.current)
      onTyping()
      typingTimeout.current = setTimeout(() => {}, 1000)
    }
  }

  function submit() {
    const msg = text.trim()
    if (!msg || disabled) return
    onSend(msg)
    setText('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.overflowY = 'hidden'
    }
    // Re-focus after send on desktop
    if (window.innerWidth >= 768) {
      textareaRef.current?.focus()
    }
  }

  const remaining = MAX - text.length
  const nearLimit = remaining <= 200

  return (
    <div className="border-t border-border bg-surface px-3 sm:px-4 py-2.5 sm:py-3">
      {rateLimited && (
        <div className="mb-2 text-xs text-amber-400 bg-amber-400/10 px-3 py-1.5 rounded-lg flex items-center gap-2">
          <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current shrink-0"><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>
          Slow down — you're sending messages too fast.
        </div>
      )}
      <div className="flex items-end gap-2">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleChange}
          onKeyDown={handleKey}
          disabled={disabled}
          placeholder="Type a message…"
          rows={1}
          className="flex-1 resize-none bg-elevated border border-border rounded-xl px-3 sm:px-4 py-2.5 text-sm text-primary placeholder-muted focus:outline-none focus:border-accent/60 transition-colors disabled:opacity-50 disabled:cursor-not-allowed leading-relaxed"
        />
        <button
          onClick={submit}
          disabled={!text.trim() || disabled}
          className="shrink-0 w-10 h-10 rounded-xl bg-accent hover:bg-accent-dim active:scale-95 transition-all disabled:bg-accent/40 disabled:cursor-not-allowed flex items-center justify-center"
        >
          <SendIcon />
        </button>
      </div>
      {nearLimit && (
        <p className={`text-xs mt-1 text-right ${remaining <= 0 ? 'text-red-400' : 'text-muted'}`}>
          {remaining} remaining
        </p>
      )}
    </div>
  )
}
