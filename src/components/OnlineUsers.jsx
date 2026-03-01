import { useEffect } from 'react'

function UserRow({ username }) {
  return (
    <div className="flex items-center gap-2 py-1.5 px-2 rounded-lg hover:bg-elevated transition-colors">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
      <span className="text-sm text-primary truncate">{username}</span>
    </div>
  )
}

/* Desktop sidebar (always visible on lg+) */
export function OnlineUsersSidebar({ users }) {
  return (
    <aside className="w-56 shrink-0 border-l border-border bg-surface/50 p-4 overflow-y-auto hidden lg:flex flex-col gap-1">
      <p className="text-muted text-xs uppercase tracking-widest font-semibold mb-3">
        Online &mdash; {users.length}
      </p>
      {users.map(u => <UserRow key={u} username={u} />)}
      {users.length === 0 && (
        <span className="text-muted text-xs italic">Nobody here yet</span>
      )}
    </aside>
  )
}

/* Mobile bottom sheet (shown on < lg) */
export function OnlineUsersDrawer({ users, open, onClose }) {
  // Lock body scroll when open
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity duration-200 lg:hidden ${
          open ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />
      {/* Drawer */}
      <div
        className={`fixed inset-x-0 bottom-0 z-50 bg-surface border-t border-border rounded-t-2xl
                     transition-transform duration-300 ease-out lg:hidden max-h-[60vh] flex flex-col ${
          open ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-2">
          <div className="w-10 h-1 rounded-full bg-border" />
        </div>
        <div className="px-4 pb-2 flex items-center justify-between">
          <p className="text-muted text-xs uppercase tracking-widest font-semibold">
            Online &mdash; {users.length}
          </p>
          <div className="flex items-center gap-2">
            <a
              href="https://github.com/yasiraly07"
              target="_blank"
              rel="noopener noreferrer"
              className="group"
            >
              <img
                src="/icons/profile.jpg"
                alt="Yasir Abbas"
                className="w-7 h-7 rounded-full ring-2 ring-border group-hover:ring-accent transition-all"
              />
            </a>
            <button
              onClick={onClose}
              className="text-muted hover:text-primary text-xs transition-colors p-1"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
              </svg>
            </button>
          </div>
        </div>
        <div className="overflow-y-auto px-4 pb-4 flex flex-col gap-0.5">
          {users.map(u => <UserRow key={u} username={u} />)}
          {users.length === 0 && (
            <span className="text-muted text-xs italic py-2">Nobody here yet</span>
          )}
        </div>
      </div>
    </>
  )
}

/* Keep the old default export for backwards compat — renders the sidebar */
export default function OnlineUsers({ users }) {
  return <OnlineUsersSidebar users={users} />
}
