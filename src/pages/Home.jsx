import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { createRoom, getRoomStatus } from '../api'

export default function Home() {
  const navigate = useNavigate()
  const location = useLocation()
  const redirectError = location.state?.error ?? ''

  // Clear the error from history so it doesn't reappear on future visits
  useEffect(() => {
    if (redirectError) {
      window.history.replaceState({}, '')
    }
  }, [redirectError])

  const [joinId,      setJoinId]      = useState('')
  const [creating,    setCreating]    = useState(false)
  const [joining,     setJoining]     = useState(false)
  const [createError, setCreateError] = useState('')
  const [joinError,   setJoinError]   = useState('')

  async function handleCreate() {
    setCreating(true)
    setCreateError('')
    try {
      const { room_id } = await createRoom()
      // Pass `fresh:true` so Room.jsx skips the empty-room guard for the creator
      navigate(`/room/${room_id}`, { state: { fresh: true } })
    } catch {
      setCreateError('Could not create room. Is the server running?')
    } finally {
      setCreating(false)
    }
  }

  async function handleJoin(e) {
    e.preventDefault()
    const id = joinId.trim().toUpperCase()
    if (!id) return
    setJoining(true)
    setJoinError('')
    try {
      const status = await getRoomStatus(id)
      if (!status.exists) {
        setJoinError('Room not found. Double-check the ID.')
        setJoining(false)
        return
      }
      if (status.user_count === 0) {
        setJoinError('Nobody is online in that room right now.')
        setJoining(false)
        return
      }
      navigate(`/room/${id}`)
    } catch {
      setJoinError('Could not reach the server.')
    } finally {
      setJoining(false)
    }
  }

  return (
    <div className="min-h-screen bg-base flex flex-col items-center justify-center p-4">
      {/* background grid */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.04]"
        style={{ backgroundImage: 'linear-gradient(#6366f1 1px,transparent 1px),linear-gradient(90deg,#6366f1 1px,transparent 1px)', backgroundSize: '48px 48px' }} />

      <div className="relative z-10 w-full max-w-md animate-slide-in">
        {/* Error banner from redirect (e.g. room was empty or full) */}
        {redirectError && (
          <div className="mb-6 text-sm text-red-400 bg-red-400/10 border border-red-400/20 px-4 py-3 rounded-xl text-center">
            {redirectError}
          </div>
        )}
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-accent/10 border border-accent/20 mb-4">
            <svg viewBox="0 0 24 24" className="w-7 h-7 text-accent fill-current">
              <path d="M20 2H4a2 2 0 00-2 2v18l4-4h14a2 2 0 002-2V4a2 2 0 00-2-2zm-2 10H6V10h12v2zm0-3H6V7h12v2z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-primary">LetsChat</h1>
          <p className="text-muted text-sm mt-1 font-light">Real-time chat. No account required.</p>
        </div>

        {/* Create */}
        <div className="bg-surface border border-border rounded-2xl p-6 mb-3 hover:border-accent/30 transition-colors">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <h2 className="text-sm font-semibold text-primary uppercase tracking-widest">Create a Room</h2>
          </div>
          <p className="text-muted text-sm mb-4">Start a new chat session and share the ID with anyone.</p>
          {createError && <p className="text-red-400 text-xs mb-3 bg-red-400/10 px-3 py-2 rounded-lg">{createError}</p>}
          <button onClick={handleCreate} disabled={creating}
            className="w-full py-2.5 rounded-xl bg-accent hover:bg-accent-dim active:scale-[0.98] text-white font-semibold text-sm transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2">
            {creating ? (<><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Creating…</>) : 'Create Room'}
          </button>
        </div>

        <div className="flex items-center gap-3 my-4">
          <div className="flex-1 h-px bg-border" /><span className="text-muted text-xs">or</span><div className="flex-1 h-px bg-border" />
        </div>

        {/* Join */}
        <div className="bg-surface border border-border rounded-2xl p-6 hover:border-accent/30 transition-colors">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <h2 className="text-sm font-semibold text-primary uppercase tracking-widest">Join a Room</h2>
          </div>
          <p className="text-muted text-sm mb-4">Have a Room ID? Enter it below.</p>
          {joinError && <p className="text-red-400 text-xs mb-3 bg-red-400/10 px-3 py-2 rounded-lg">{joinError}</p>}
          <form onSubmit={handleJoin} className="flex gap-2">
            <input value={joinId} onChange={e => setJoinId(e.target.value.toUpperCase())}
              placeholder="e.g. A3F9C12B0E" maxLength={10}
              className="flex-1 bg-elevated border border-border rounded-xl px-4 py-2.5 text-sm font-mono text-primary placeholder-muted focus:outline-none focus:border-accent/60 transition-colors" />
            <button type="submit" disabled={!joinId.trim() || joining}
              className="px-5 py-2.5 rounded-xl bg-elevated border border-border hover:border-accent/40 text-primary text-sm font-semibold transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
              {joining ? <span className="w-4 h-4 border-2 border-muted border-t-primary rounded-full animate-spin" /> : 'Join'}
            </button>
          </form>
        </div>

        <p className="text-center text-muted text-xs mt-8 mb-2">No account needed. Just share the Room ID to start chatting.</p>
      </div>

      {/* Footer */}
      <footer className="relative z-10 mt-auto pt-6 pb-4 text-center text-muted text-xs">
        Built with{' '}
        <svg viewBox="0 0 24 24" className="inline w-3.5 h-3.5 -mt-0.5 fill-current" style={{ color: '#6366f1' }} aria-label="love">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>{' '}
        by{' '}
        <a href="https://github.com/yasiraly07" target="_blank" rel="noopener noreferrer"
          className="text-accent hover:underline">Yasir Abbas</a>
      </footer>
    </div>
  )
}
