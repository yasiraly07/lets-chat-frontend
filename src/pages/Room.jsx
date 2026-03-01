import { useState, useEffect } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { getRoomStatus } from '../api'
import { useChat } from '../hooks/useChat'
import UsernameModal from '../components/UsernameModal'
import RoomHeader    from '../components/RoomHeader'
import MessageList   from '../components/MessageList'
import MessageInput  from '../components/MessageInput'
import TypingIndicator from '../components/TypingIndicator'
import { OnlineUsersSidebar, OnlineUsersDrawer } from '../components/OnlineUsers'

// Room-scoped key so different rooms can have different usernames,
// and localStorage keeps it across tabs and refreshes.
const storageKey = (roomId) => `lc_username_${roomId}`

export default function Room() {
  const { roomId } = useParams()
  const navigate   = useNavigate()
  const location   = useLocation()
  const normalId   = roomId?.toUpperCase() ?? ''

  const savedUsername = localStorage.getItem(storageKey(normalId)) ?? ''
  const isReturning   = savedUsername !== ''          // user was in this room before
  const isFresh       = location.state?.fresh === true // creator just created the room

  const [username,      setUsername]      = useState(savedUsername)
  const [usernameError, setUsernameError] = useState('')
  const [showModal,     setShowModal]     = useState(savedUsername === '')
  const [showDrawer,    setShowDrawer]    = useState(false)

  // Gate: only redirect for brand-new URL visits, never on refresh/returning users
  useEffect(() => {
    if (isFresh || isReturning) return
    let cancelled = false
    getRoomStatus(normalId).then(status => {
      if (cancelled) return
      if (!status.exists) {
        navigate('/', { replace: true, state: { error: 'That room does not exist.' } })
      } else if (status.user_count === 0) {
        navigate('/', { replace: true, state: { error: 'Nobody is online in that room right now.' } })
      }
    }).catch(() => {})
    return () => { cancelled = true }
  }, [normalId, isFresh, isReturning, navigate])

  const activeUsername = showModal ? '' : username

  const {
    messages,
    typingUsers,
    onlineUsers,
    status,
    closeCode,
    rateLimited,
    sendMessage,
    sendTyping,
  } = useChat(normalId, activeUsername)

  useEffect(() => {
    if (closeCode === 4001) {
      localStorage.removeItem(storageKey(normalId))
      setUsername('')
      setUsernameError('That username is already taken. Choose another.')
      setShowModal(true)
    }
    if (closeCode === 4002) {
      localStorage.removeItem(storageKey(normalId))
      setUsername('')
      setUsernameError('Invalid username. Use letters, digits, spaces, hyphens, or underscores.')
      setShowModal(true)
    }
    if (closeCode === 4003) {
      navigate('/', { state: { error: 'That room is full.' } })
    }
  }, [closeCode, navigate, normalId])

  function confirmUsername(name) {
    localStorage.setItem(storageKey(normalId), name)
    setUsername(name)
    setUsernameError('')
    setShowModal(false)
  }

  const isDisconnected = status === 'disconnected' && !showModal
  const isReconnecting = status === 'reconnecting'

  return (
    <div className="h-screen w-full flex flex-col bg-base overflow-hidden">
      {/* Username prompt */}
      {showModal && (
        <UsernameModal onConfirm={confirmUsername} error={usernameError} />
      )}

      {/* Fixed top bar */}
      <RoomHeader
        roomId={normalId}
        onlineUsers={onlineUsers}
        status={status}
        onToggleUsers={() => setShowDrawer(prev => !prev)}
      />

      {/* Reconnecting banner */}
      {isReconnecting && (
        <div className="flex items-center justify-center gap-2 bg-amber-500/10 border-b border-amber-500/20 text-amber-400 text-xs py-1.5 animate-fade-in">
          <span className="w-3 h-3 border-2 border-amber-400/30 border-t-amber-400 rounded-full animate-spin" />
          Reconnecting…
        </div>
      )}

      {/* Main content */}
      <div className="flex flex-1 min-h-0">
        {/* Chat area */}
        <div className="flex flex-col flex-1 min-w-0">
          <MessageList messages={messages} myUsername={username} />
          <TypingIndicator users={typingUsers.filter(u => u !== username)} />
          <MessageInput
            onSend={sendMessage}
            onTyping={sendTyping}
            disabled={status !== 'connected' || showModal}
            rateLimited={rateLimited}
          />
        </div>

        {/* Desktop sidebar */}
        <OnlineUsersSidebar users={onlineUsers} />
      </div>

      {/* Mobile drawer */}
      <OnlineUsersDrawer
        users={onlineUsers}
        open={showDrawer}
        onClose={() => setShowDrawer(false)}
      />

      {/* Profile avatar — bottom-right */}
      <a href="https://github.com/yasiraly07" target="_blank" rel="noopener noreferrer"
        className="fixed bottom-4 right-4 z-20 group hidden lg:block">
        <img src="/icons/profile.jpg" alt="Yasir Abbas"
          className="w-8 h-8 rounded-full ring-2 ring-border group-hover:ring-accent transition-all shadow-lg opacity-60 group-hover:opacity-100" />
      </a>

      {/* Disconnected banner */}
      {isDisconnected && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl px-4 py-2.5 shadow-lg shadow-black/30 animate-fade-in">
          <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current shrink-0">
            <path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/>
          </svg>
          <span>Disconnected.</span>
          <button
            onClick={() => window.location.reload()}
            className="underline underline-offset-2 hover:text-red-300 transition-colors font-medium"
          >
            Reload
          </button>
        </div>
      )}
    </div>
  )
}
