export default function TypingIndicator({ users }) {
  if (!users.length) return null
  const label =
    users.length === 1 ? `${users[0]} is typing` :
    users.length === 2 ? `${users[0]} and ${users[1]} are typing` :
    `${users.length} people are typing`

  return (
    <div className="flex items-center gap-2 px-4 py-1.5 text-muted text-xs animate-fade-in">
      <span className="flex gap-1 items-center">
        {[0, 1, 2].map(i => (
          <span
            key={i}
            className="w-1 h-1 rounded-full bg-muted"
            style={{ animation: `bounce3 1.2s infinite ease-in-out`, animationDelay: `${i * 0.2}s` }}
          />
        ))}
      </span>
      <span>{label}…</span>
    </div>
  )
}
