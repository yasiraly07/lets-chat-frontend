import { useEffect, useRef, useState, useCallback } from 'react'
import { WS_BASE } from '../api'

const PING_INTERVAL   = 25000   // keep-alive ping every 25 s
const TYPING_TTL      = 2500    // clear typing indicator after 2.5 s
const TYPING_DEBOUNCE = 1000    // send typing event at most every 1 s
const RECONNECT_BASE  = 1000    // first reconnect delay (ms)
const RECONNECT_MAX   = 15000   // cap for exponential backoff
const RECONNECT_CODES = new Set([1006, 1011, 1012, 1013, 1014])  // abnormal close codes worth retrying

export function useChat(roomId, username) {
  const wsRef          = useRef(null)
  const pingRef        = useRef(null)
  const typingTimers   = useRef({})   // username -> clearTimeout handle
  const lastTypingSent = useRef(0)
  const reconnectRef   = useRef(null) // timeout handle for reconnect
  const retriesRef     = useRef(0)
  const intentionalClose = useRef(false)

  const [messages,    setMessages]    = useState([])
  const [typingUsers, setTypingUsers] = useState([])
  const [onlineUsers, setOnlineUsers] = useState([])
  const [status,      setStatus]      = useState('connecting')
  const [closeCode,   setCloseCode]   = useState(null)
  const [rateLimited, setRateLimited] = useState(false)

  // derive my user_id from the first own message
  const myUserIdRef = useRef(null)

  const removeTyping = useCallback((uname) => {
    setTypingUsers(prev => prev.filter(u => u !== uname))
    delete typingTimers.current[uname]
  }, [])

  const handleMessage = useCallback((event) => {
    let msg
    try { msg = JSON.parse(event.data) } catch { return }

    switch (msg.type) {
      case 'history':
        setMessages(msg.messages ?? [])
        break

      case 'message': {
        // Record own user_id on first own message
        if (!myUserIdRef.current && msg.username === username) {
          myUserIdRef.current = msg.user_id
        }
        setMessages(prev => [...prev, { ...msg, _isMine: msg.user_id === myUserIdRef.current }])
        removeTyping(msg.username)
        break
      }

      case 'system':
        setMessages(prev => [...prev, msg])
        if (msg.users) setOnlineUsers(msg.users)
        break

      case 'typing': {
        const uname = msg.username
        setTypingUsers(prev => prev.includes(uname) ? prev : [...prev, uname])
        clearTimeout(typingTimers.current[uname])
        typingTimers.current[uname] = setTimeout(() => removeTyping(uname), TYPING_TTL)
        break
      }

      case 'rate_limited':
        setRateLimited(true)
        setTimeout(() => setRateLimited(false), 3000)
        break

      case 'error':
        console.warn('Server error:', msg.content)
        break

      case 'pong':
        break

      default:
        break
    }
  }, [username, removeTyping])

  // ----------------------------------------------------------------
  // Core WebSocket connection + auto-reconnect
  // ----------------------------------------------------------------
  const connect = useCallback(() => {
    if (!roomId || !username) return

    const url = `${WS_BASE}/ws/${encodeURIComponent(roomId)}?username=${encodeURIComponent(username)}`
    const ws = new WebSocket(url)
    wsRef.current = ws
    setStatus(retriesRef.current > 0 ? 'reconnecting' : 'connecting')
    setCloseCode(null)

    ws.onopen = () => {
      setStatus('connected')
      retriesRef.current = 0
      pingRef.current = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'ping' }))
        }
      }, PING_INTERVAL)
    }

    ws.onmessage = handleMessage

    ws.onclose = (e) => {
      clearInterval(pingRef.current)
      setCloseCode(e.code)

      // Don't reconnect if the close was intentional or a known error code (username taken, room full, invalid input)
      if (intentionalClose.current || [4001, 4002, 4003].includes(e.code)) {
        setStatus('disconnected')
        return
      }

      // Auto-reconnect on abnormal disconnects
      if (e.code === 1000 && e.wasClean) {
        setStatus('disconnected')
        return
      }

      // Schedule reconnect with exponential backoff
      const delay = Math.min(RECONNECT_BASE * Math.pow(2, retriesRef.current), RECONNECT_MAX)
      retriesRef.current += 1
      setStatus('reconnecting')
      reconnectRef.current = setTimeout(connect, delay)
    }

    ws.onerror = () => {
      // onerror is always followed by onclose — let onclose handle state
    }
  }, [roomId, username, handleMessage])

  useEffect(() => {
    if (!roomId || !username) return

    intentionalClose.current = false
    retriesRef.current = 0
    setMessages([])
    setOnlineUsers([])
    setTypingUsers([])
    myUserIdRef.current = null

    connect()

    return () => {
      intentionalClose.current = true
      clearInterval(pingRef.current)
      clearTimeout(reconnectRef.current)
      Object.values(typingTimers.current).forEach(clearTimeout)
      typingTimers.current = {}
      wsRef.current?.close()
    }
  }, [roomId, username, connect])

  const sendMessage = useCallback((content) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'message', content }))
    }
  }, [])

  const sendTyping = useCallback(() => {
    const now = Date.now()
    if (now - lastTypingSent.current < TYPING_DEBOUNCE) return
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'typing' }))
      lastTypingSent.current = now
    }
  }, [])

  return {
    messages,
    typingUsers,
    onlineUsers,
    status,
    closeCode,
    rateLimited,
    myUserId: myUserIdRef.current,
    sendMessage,
    sendTyping,
  }
}
