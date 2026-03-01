// Single env var: VITE_BACKEND_URL (e.g. "https://api.example.com")
// Falls back to same-origin when not set.
const BACKEND = (import.meta.env.VITE_BACKEND_URL ?? '').replace(/\/+$/, '')

export const API_BASE = BACKEND

// Derive WebSocket base from the HTTP URL
// https://x.com -> wss://x.com   |   http://x.com -> ws://x.com   |   '' -> ''
export const WS_BASE = BACKEND
  ? BACKEND.replace(/^http/, 'ws')
  : ''

export async function createRoom() {
  const res = await fetch(`${API_BASE}/api/rooms/create`, { method: 'POST' })
  if (!res.ok) throw new Error(`Failed to create room: ${res.status}`)
  return res.json()
}

export async function getRoomStatus(roomId) {
  const res = await fetch(`${API_BASE}/api/rooms/${roomId}/status`)
  if (!res.ok) throw new Error(`Failed to get room status: ${res.status}`)
  return res.json()
}
