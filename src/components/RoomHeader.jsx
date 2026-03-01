import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function RoomHeader({ roomId, onlineUsers, status, onToggleUsers }) {
  const navigate = useNavigate()
  const [copied, setCopied] = useState(false)

  function copyId() {
    navigator.clipboard.writeText(roomId).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const statusColor = {
    connected:    'bg-emerald-400',
    connecting:   'bg-yellow-400 animate-pulse',
    reconnecting: 'bg-yellow-400 animate-pulse',
    disconnected: 'bg-red-400',
    error:        'bg-red-400',
  }[status] ?? 'bg-muted'

  const statusLabel = {
    connected:    null,
    connecting:   'Connecting…',
    reconnecting: 'Reconnecting…',
    disconnected: 'Offline',
    error:        'Error',
  }[status]

  return (
    <header className="h-14 flex items-center justify-between px-3 sm:px-4 border-b border-border bg-surface/80 backdrop-blur-md shrink-0 z-10">
      {/* Left: logo + room id */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <div className="flex items-center gap-1.5">
          <svg viewBox="0 0 24 24" className="w-4 h-4 text-accent fill-current shrink-0">
            <path d="M20 2H4a2 2 0 00-2 2v18l4-4h14a2 2 0 002-2V4a2 2 0 00-2-2z"/>
          </svg>
          <span className="text-muted text-xs hidden sm:block">Room</span>
        </div>
        <button
          onClick={copyId}
          title="Copy Room ID"
          className="flex items-center gap-1.5 sm:gap-2 bg-elevated border border-border rounded-lg px-2 sm:px-3 py-1 hover:border-accent/40 transition-colors group"
        >
          <span className="font-mono text-xs font-medium text-primary tracking-wider">{roomId}</span>
          <span className="text-muted text-xs group-hover:text-accent transition-colors">
            {copied ? (
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-emerald-400"><path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg>
            ) : (
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current"><path d="M16 1H4a2 2 0 00-2 2v14h2V3h12V1zm3 4H8a2 2 0 00-2 2v14a2 2 0 002 2h11a2 2 0 002-2V7a2 2 0 00-2-2zm0 16H8V7h11v14z"/></svg>
            )}
          </span>
        </button>
        {copied && <span className="text-emerald-400 text-xs hidden sm:block animate-fade-in">Copied!</span>}
      </div>

      {/* Right: status label + online count + leave */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Status label (only for non-connected states) */}
        {statusLabel && (
          <span className="text-xs text-amber-400 hidden sm:block animate-fade-in">{statusLabel}</span>
        )}

        {/* Online count — clickable on mobile to open drawer */}
        <button
          onClick={onToggleUsers}
          className="flex items-center gap-1.5 bg-elevated border border-border rounded-lg px-2.5 py-1 hover:border-accent/40 transition-colors"
          title="Online users"
        >
          <span className={`w-2 h-2 rounded-full shrink-0 ${statusColor}`} />
          <span className="text-xs text-primary font-medium">{onlineUsers.length}</span>
          <span className="text-muted text-xs hidden sm:block">online</span>
          {/* Chevron on mobile */}
          <svg viewBox="0 0 24 24" className="w-3 h-3 fill-muted lg:hidden">
            <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z"/>
          </svg>
        </button>

        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-1.5 text-muted hover:text-red-400 text-xs transition-colors px-2 py-1 rounded-lg hover:bg-red-400/10"
          title="Leave room"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
            <path d="M10.09 15.59L11.5 17l5-5-5-5-1.41 1.41L12.67 11H3v2h9.67l-2.58 2.59zM19 3H5a2 2 0 00-2 2v4h2V5h14v14H5v-4H3v4a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2z"/>
          </svg>
          <span className="hidden sm:block">Leave</span>
        </button>
      </div>
    </header>
  )
}
