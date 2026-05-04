import { useState, useEffect, useRef, useCallback } from 'react'
import { socketService, SenderType } from '@services/socketService'

export function useChat({ currentUserId, senderType, token }) {
  const [messages, setMessages]     = useState([])       
  const [input, setInput]           = useState('')
  const [loading, setLoading]       = useState(false)
  const [connected, setConnected]   = useState(false)
  const [onlineUsers, setOnlineUsers] = useState(new Set())
  const [typingUsers, setTypingUsers] = useState({})     
  const [conversationId, setConversationId] = useState(null)
  const [activeTargetId, setActiveTargetId] = useState(null)

  const typingTimeout = useRef(null)

  useEffect(() => {
    if (!token) return

    socketService.connect(token)

    const unsubConnect    = socketService.onConnect(() => setConnected(true))
    const unsubDisconnect = socketService.onDisconnect(() => setConnected(false))
    const unsubReceive = socketService.onReceiveMessage((msg) => {
      setMessages((prev) => {
        
        if (prev.find((m) => m._id === msg._id)) return prev
        return [...prev, msg]
      })
    })

    const unsubHistory = socketService.onMessageHistory((history) => {
      setMessages(history)
      setLoading(false)
    })

    const unsubOnline  = socketService.onUserOnline(({ userId }) => {
      setOnlineUsers((prev) => new Set([...prev, userId]))
    })
    const unsubOffline = socketService.onUserOffline(({ userId }) => {
      setOnlineUsers((prev) => { const s = new Set(prev); s.delete(userId); return s })
    })
    const unsubDisconn = socketService.on('user-disconnected', ({ userId }) => {
      setOnlineUsers((prev) => { const s = new Set(prev); s.delete(userId); return s })
    })

    // user-typing
    const unsubTyping = socketService.onUserTyping(({ userId, typing }) => {
      setTypingUsers((prev) => ({ ...prev, [userId]: typing }))
    })

    // error
    const unsubError = socketService.onError((data) => {
      console.error('[Chat] Socket error:', data.message)
    })

    return () => {
      unsubConnect(); unsubDisconnect(); unsubReceive()
      unsubHistory(); unsubOnline(); unsubOffline()
      unsubDisconn(); unsubTyping(); unsubError()
    }
  }, [token])

  const openConversation = useCallback((targetUserId) => {
    if (!targetUserId) return
    setActiveTargetId(targetUserId)
    setMessages([])
    setLoading(true)

    socketService.joinChat(targetUserId, senderType)

    socketService.getHistory(targetUserId, senderType)
  }, [senderType])

  // ── Send a message 
  const send = useCallback((messageText, targetUserId) => {
    const text   = (messageText || input).trim()
    const target = targetUserId || activeTargetId
    if (!text || !target) return

    if (conversationId) socketService.stopTyping(conversationId)

    socketService.sendMessage(text, target, senderType)
    setInput('')
  }, [input, activeTargetId, senderType, conversationId])

  const handleTyping = useCallback((convId) => {
    if (!convId) return
    socketService.startTyping(convId)

    clearTimeout(typingTimeout.current)
    typingTimeout.current = setTimeout(() => {
      socketService.stopTyping(convId)
    }, 2000)
  }, [])

  const markRead = useCallback((convId) => {
    if (convId) socketService.markAsRead(convId)
  }, [])

  const isOnline = useCallback((userId) => onlineUsers.has(userId), [onlineUsers])

  const isTyping = useCallback((userId) => !!typingUsers[userId], [typingUsers])

  return {
    messages,
    input,
    setInput,
    loading,
    connected,
    onlineUsers,
    send,
    openConversation,
    handleTyping,
    markRead,
    isOnline,
    isTyping,
  }
}
