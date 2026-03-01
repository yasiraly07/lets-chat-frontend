import { useEffect, useRef, useState, useCallback } from 'react'

/* ------------------------------------------------------------------ */
/*  System event pill                                                  */
/* ------------------------------------------------------------------ */
function SystemEvent({ msg }) {
  return (
    <div className="flex justify-center my-2.5">
      <span className="text-muted text-xs bg-elevated border border-border rounded-full px-3 py-1 max-w-[85%] text-center">
        {msg.content}
        {msg.user_count !== undefined && (
          <span className="text-subtle ml-1">({msg.user_count} online)</span>
        )}
      </span>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Chat bubble — supports grouped mode (no avatar row / repeated name) */
/* ------------------------------------------------------------------ */
function ChatBubble({ msg, isMine, isGrouped }) {
  const time = new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  return (
    <div className={`flex flex-col max-w-[80%] sm:max-w-[70%] ${isMine ? 'self-end items-end' : 'self-start items-start'}`}>
      {/* Username — only on first message of a group */}
      {!isMine && !isGrouped && (
        <span className="text-[11px] text-muted px-1 mb-0.5">{msg.username}</span>
      )}
      <div
        className={`px-3.5 py-2 text-sm leading-relaxed break-words whitespace-pre-wrap ${
          isMine
            ? `bg-accent text-white ${isGrouped ? 'rounded-2xl rounded-br-sm' : 'rounded-2xl rounded-br-sm'}`
            : `bg-elevated border border-border text-primary ${isGrouped ? 'rounded-2xl rounded-bl-sm' : 'rounded-2xl rounded-bl-sm'}`
        }`}
      >
        {msg.content}
      </div>
      {/* Timestamp — only on last message of a group (handled by caller via isLast prop) */}
      {msg._showTime && (
        <span className="text-[10px] text-subtle px-1 mt-0.5">{time}</span>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Scroll-to-bottom FAB                                               */
/* ------------------------------------------------------------------ */
function ScrollButton({ count, onClick }) {
  return (
    <button
      onClick={onClick}
      className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5
                 bg-accent hover:bg-accent-dim text-white text-xs font-medium
                 rounded-full pl-3 pr-3 py-1.5 shadow-lg shadow-black/40
                 transition-all animate-fade-up"
    >
      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
        <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z"/>
      </svg>
      {count > 0 ? `${count} new message${count > 1 ? 's' : ''}` : 'Scroll to bottom'}
    </button>
  )
}

/* ------------------------------------------------------------------ */
/*  Group consecutive messages from the same user                      */
/* ------------------------------------------------------------------ */
function groupMessages(messages, myUsername) {
  return messages.map((msg, i) => {
    if (msg.type !== 'message') return msg

    const prev = messages[i - 1]
    const next = messages[i + 1]

    // Same sender as previous message (and previous was also a chat message)?
    const isGrouped =
      prev?.type === 'message' &&
      prev.username === msg.username

    // Is this the last message in a consecutive run from the same sender?
    const isLast =
      !next ||
      next.type !== 'message' ||
      next.username !== msg.username

    return {
      ...msg,
      _isMine: msg.username === myUsername,
      _isGrouped: isGrouped,
      _showTime: isLast,
    }
  })
}

/* ------------------------------------------------------------------ */
/*  Main list                                                          */
/* ------------------------------------------------------------------ */
const NEAR_BOTTOM_PX = 120

export default function MessageList({ messages, myUsername }) {
  const containerRef = useRef(null)
  const bottomRef    = useRef(null)
  const [isNearBottom, setIsNearBottom] = useState(true)
  const [unseenCount, setUnseenCount]  = useState(0)
  const prevLenRef = useRef(0)

  // Track scroll position
  const onScroll = useCallback(() => {
    const el = containerRef.current
    if (!el) return
    const near = el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_BOTTOM_PX
    setIsNearBottom(near)
    if (near) setUnseenCount(0)
  }, [])

  // Auto-scroll when new messages arrive AND user is near bottom
  useEffect(() => {
    const newCount = messages.length - prevLenRef.current
    prevLenRef.current = messages.length

    if (isNearBottom) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    } else if (newCount > 0) {
      setUnseenCount(prev => prev + newCount)
    }
  }, [messages, isNearBottom])

  // Initial scroll to bottom on first render
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'instant' })
  }, [])

  function scrollToBottom() {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    setUnseenCount(0)
  }

  if (!messages.length) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-muted text-sm gap-3 select-none px-4">
        <div className="w-14 h-14 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-7 h-7 fill-current text-accent opacity-60">
            <path d="M20 2H4a2 2 0 00-2 2v18l4-4h14a2 2 0 002-2V4a2 2 0 00-2-2z"/>
          </svg>
        </div>
        <div className="text-center">
          <p className="text-primary font-medium mb-1">No messages yet</p>
          <p className="text-muted text-xs">Be the first to say hello!</p>
        </div>
      </div>
    )
  }

  const grouped = groupMessages(messages, myUsername)

  return (
    <div className="relative flex-1 min-h-0">
      <div
        ref={containerRef}
        onScroll={onScroll}
        className="absolute inset-0 overflow-y-auto px-3 sm:px-4 py-4 flex flex-col gap-0.5"
      >
        {grouped.map((msg, i) => {
          if (msg.type === 'system') return <SystemEvent key={msg.message_id ?? `sys-${i}`} msg={msg} />
          if (msg.type === 'message') {
            const isMine = msg._isMine
            return (
              <div
                key={msg.message_id ?? i}
                className={`flex w-full ${!msg._isGrouped ? 'mt-2' : 'mt-0.5'} ${isMine ? 'justify-end' : 'justify-start'} animate-fade-up`}
              >
                <ChatBubble msg={msg} isMine={isMine} isGrouped={msg._isGrouped} />
              </div>
            )
          }
          return null
        })}
        <div ref={bottomRef} />
      </div>

      {/* Scroll-to-bottom button when user scrolled up */}
      {!isNearBottom && (
        <ScrollButton count={unseenCount} onClick={scrollToBottom} />
      )}
    </div>
  )
}
