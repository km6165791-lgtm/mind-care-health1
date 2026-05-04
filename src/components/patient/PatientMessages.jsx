import { useState, useRef, useEffect, useCallback } from 'react'
import { getAIWellnessReply } from '@services/aiService'
import { socketService, SenderType } from '@services/socketService'
import { useAuth } from '@context/AuthContext'

const CONTACTS = [
  { id:'ai',  name:'MindCare AI',     emoji:'🤖', sub:'AI Wellness Assistant', last:'Always here for you',     isAI:true,  doctorId:null,        unread:0 },
  { id:'dr1', name:'Dr. Sarah Ahmed', emoji:'👩‍⚕️', sub:'Clinical Psychologist',  last:'See you Thursday!',       isAI:false, doctorId:'DOCTOR_ID_1', unread:2 },
  { id:'dr2', name:'Dr. Omar Hassan', emoji:'👨‍⚕️', sub:'CBT Therapist',          last:'How did the exercise go?',isAI:false, doctorId:'DOCTOR_ID_2', unread:0 },
]

function TypingIndicator() {
  return (
    <div className="cm them">
      <div className="typing-dots"><span /><span /><span /></div>
    </div>
  )
}

export default function PatientMessages() {
  const { user, token }                     = useAuth()
  const [activeId, setActiveId]             = useState('ai')
  const [aiMessages, setAiMessages]         = useState([
    { _id:'ai-init', senderId:'ai', messageText:"Hi! I'm your MindCare AI companion 🌿 How are you feeling today?" },
  ])
  const [socketMessages, setSocketMessages] = useState([])
  const [input, setInput]                   = useState('')
  const [aiLoading, setAiLoading]           = useState(false)
  const [socketLoading, setSocketLoading]   = useState(false)
  const [connected, setConnected]           = useState(false)
  const [onlineUsers, setOnlineUsers]       = useState(new Set())
  const [typingMap, setTypingMap]           = useState({})
  const [conversationId, setConversationId] = useState(null)
  const msgsRef   = useRef(null)
  const typingRef = useRef(null)

  const active = CONTACTS.find((c) => c.id === activeId)

  useEffect(() => {
    if (msgsRef.current) msgsRef.current.scrollTop = msgsRef.current.scrollHeight
  }, [aiMessages, socketMessages, aiLoading, socketLoading, typingMap])

  // Socket setup
  useEffect(() => {
    if (!token) return
    socketService.connect(token)

    const unsubs = [
      socketService.onConnect(() => setConnected(true)),
      socketService.onDisconnect(() => setConnected(false)),
      socketService.onReceiveMessage((msg) => {
        setSocketMessages((prev) => prev.find((m) => m._id === msg._id) ? prev : [...prev, msg])
      }),
      socketService.onMessageHistory((history) => {
        setSocketMessages(history || [])
        setSocketLoading(false)
      }),
      socketService.onUserOnline(({ userId }) => setOnlineUsers((p) => new Set([...p, userId]))),
      socketService.onUserOffline(({ userId }) => {
        setOnlineUsers((p) => { const s = new Set(p); s.delete(userId); return s })
      }),
      socketService.on('user-disconnected', ({ userId }) => {
        setOnlineUsers((p) => { const s = new Set(p); s.delete(userId); return s })
      }),
      socketService.onUserTyping(({ userId, typing }) => {
        setTypingMap((p) => ({ ...p, [userId]: typing }))
      }),
      socketService.onError((err) => console.error('[Chat]', err.message)),
    ]
    return () => unsubs.forEach((fn) => fn())
  }, [token])

  // Open conversation when switching to a doctor tab
  useEffect(() => {
    if (!active || active.isAI || !active.doctorId) return
    setSocketMessages([])
    setSocketLoading(true)
    socketService.joinChat(active.doctorId, SenderType.PATIENT)
    socketService.getHistory(active.doctorId, SenderType.PATIENT)
  }, [activeId])

  // Extract conversationId and mark as read
  useEffect(() => {
    if (socketMessages.length > 0 && !active?.isAI) {
      const convId = socketMessages[0]?.conversationId
      if (convId && convId !== conversationId) {
        setConversationId(convId)
        socketService.markAsRead(convId)
      }
    }
  }, [socketMessages])

  const send = useCallback(async () => {
    const text = input.trim()
    if (!text) return
    setInput('')

    if (conversationId) socketService.stopTyping(conversationId)
    clearTimeout(typingRef.current)

    if (active?.isAI) {
      const userMsg = { _id: Date.now(), senderId: 'me', messageText: text }
      setAiMessages((p) => [...p, userMsg])
      setAiLoading(true)
      try {
        const history = aiMessages.slice(-10).map((m) => ({ from: m.senderId === 'me' ? 'me' : 'them', text: m.messageText }))
        const reply = await getAIWellnessReply(text, history)
        setAiMessages((p) => [...p, { _id: Date.now() + 1, senderId: 'ai', messageText: reply }])
      } catch {
        setAiMessages((p) => [...p, { _id: Date.now() + 1, senderId: 'ai', messageText: "I'm here for you 💙 (AI temporarily unavailable)" }])
      } finally { setAiLoading(false) }
    } else {
      socketService.sendMessage(text, active.doctorId, SenderType.PATIENT)
    }
  }, [input, active, aiMessages, conversationId])

  const handleInputChange = (e) => {
    setInput(e.target.value)
    if (!active?.isAI && conversationId) {
      socketService.startTyping(conversationId)
      clearTimeout(typingRef.current)
      typingRef.current = setTimeout(() => socketService.stopTyping(conversationId), 2000)
    }
  }

  const onKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }

  const isOnline    = (c) => !c.isAI && onlineUsers.has(c.doctorId)
  const isTypingNow = active && !active.isAI && typingMap[active.doctorId]
  const displayMessages = active?.isAI ? aiMessages : socketMessages
  const isLoading   = active?.isAI ? aiLoading : socketLoading

  return (
    <div className="chat-wrap" style={{ height:'calc(100vh - 130px)' }}>
      {/* Sidebar */}
      <div className="chat-sb">
        <div className="chat-sb-hd">
          <h3>Messages</h3>
          <div style={{ display:'flex', alignItems:'center', gap:'.4rem', fontSize:'.7rem', color: connected ? 'var(--sage)' : 'var(--muted)', marginBottom:'.5rem' }}>
            <span style={{ width:6, height:6, borderRadius:'50%', background: connected ? '#4ade80' : 'var(--muted)', display:'inline-block' }} />
            {connected ? 'Connected' : 'Connecting…'}
          </div>
          <div className="chat-search"><span>🔍</span><input placeholder="Search…" /></div>
        </div>
        <div className="contacts">
          {CONTACTS.map((c) => (
            <div key={c.id} className={`ct${activeId === c.id ? ' on' : ''}`} onClick={() => setActiveId(c.id)}>
              <div className="ct-ava">
                {c.emoji}
                {(c.isAI || isOnline(c)) && <div className="ol" />}
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ display:'flex', justifyContent:'space-between' }}>
                  <div className="ct-name">{c.name}</div>
                  <div className="ct-time">Now</div>
                </div>
                <div className="ct-last">
                  {typingMap[c.doctorId] ? <span style={{ color:'var(--sage)', fontStyle:'italic', fontSize:'.68rem' }}>typing…</span> : c.last}
                </div>
              </div>
              {c.unread > 0 && <div className="ct-unread" style={{ background:'var(--sage)' }}>{c.unread}</div>}
            </div>
          ))}
        </div>
      </div>

      {/* Main chat */}
      <div className="chat-main">
        <div className="chat-top">
          <div style={{ width:32, height:32, borderRadius:'50%', background:'var(--sage-p)', display:'flex', alignItems:'center', justifyContent:'center' }}>{active?.emoji}</div>
          <div>
            <strong>{active?.name}</strong>
            <span style={{ display:'block', color: (active?.isAI || isOnline(active)) ? 'var(--sage)' : 'var(--muted)', fontSize:'.7rem' }}>
              {active?.isAI ? '● Always Online' : isOnline(active) ? '● Online' : '○ Offline'} · {active?.sub}
            </span>
          </div>
          {active?.isAI && <span className="ai-badge">✨ AI Powered</span>}
          <div className="chat-top-r">
            <button className="ic-btn">📞</button>
            <button className="ic-btn">📹</button>
            <button className="ic-btn">⋯</button>
          </div>
        </div>

        <div className="chat-msgs" ref={msgsRef}>
          {active?.isAI && <div style={{ textAlign:'center', fontSize:'.72rem', color:'var(--muted)', padding:'.5rem 0' }}>🔒 Private & Secure</div>}
          {socketLoading && !active?.isAI && <div style={{ textAlign:'center', fontSize:'.78rem', color:'var(--muted)', padding:'2rem' }}>Loading messages…</div>}

          {displayMessages.map((msg) => {
            const isMe = msg.senderId === 'me' || msg.senderId === user?._id || msg.senderType === SenderType.PATIENT
            return (
              <div key={msg._id} className={`cm ${isMe ? 'me' : 'them'}`}>
                <div className="cm-bub" style={isMe ? { background:'var(--dark)' } : {}}>{msg.messageText}</div>
                <div className="cm-t">{msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' }) : 'Now'}</div>
              </div>
            )
          })}

          {isTypingNow && <TypingIndicator />}
          {aiLoading && active?.isAI && <TypingIndicator />}
        </div>

        <div className="chat-bar">
          <button className="ic-btn">📎</button>
          <div className="c-input">
            <input value={input} onChange={handleInputChange} onKeyDown={onKey} placeholder={active?.isAI ? "Share how you're feeling…" : "Type a message…"} />
          </div>
          <button className="send" style={{ background: isLoading ? 'var(--muted)' : 'var(--sage)' }} onClick={send} disabled={isLoading}>
            {isLoading ? '⏳' : '➤'}
          </button>
        </div>
      </div>
    </div>
  )
}
