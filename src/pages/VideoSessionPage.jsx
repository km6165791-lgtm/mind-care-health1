import { useState, useEffect, useRef } from 'react'
import { useAuth } from '@context/AuthContext'

export default function VideoSessionPage({ session, onEnd }) {
  const { user } = useAuth()
  const [elapsed, setElapsed]   = useState(0)
  const [muted, setMuted]       = useState(false)
  const [camOff, setCamOff]     = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [messages, setMessages] = useState([
    { from:'system', text:'Session started. Connection is secure and encrypted.' }
  ])
  const [input, setInput]       = useState('')
  const [showEnd, setShowEnd]   = useState(false)
  const timerRef = useRef(null)

  // Session info defaults
  const doctorName = session?.doctor || 'Dr. Sarah Ahmed'
  const doctorSpec = session?.spec   || 'Clinical Psychology'
  const sessionType = session?.type  || 'Video Session'

  useEffect(() => {
    timerRef.current = setInterval(() => setElapsed(e => e + 1), 1000)
    return () => clearInterval(timerRef.current)
  }, [])

  const fmt = (s) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`
  }

  const sendMsg = () => {
    if (!input.trim()) return
    setMessages(m => [...m, { from:'me', text: input.trim() }])
    setInput('')
    // Simulate doctor reply
    setTimeout(() => {
      setMessages(m => [...m, { from:'doctor', text:"I can hear you. Let's continue from where we left off." }])
    }, 1800)
  }

  const handleEnd = () => setShowEnd(true)
  const confirmEnd = () => { clearInterval(timerRef.current); onEnd && onEnd() }

  return (
    <div style={{ position:'fixed', inset:0, background:'#0d0f14', zIndex:500, display:'flex', flexDirection:'column', fontFamily:"'Plus Jakarta Sans',sans-serif" }}>

      {/* Top Bar */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'.9rem 1.5rem',
        background:'rgba(255,255,255,.04)', borderBottom:'1px solid rgba(255,255,255,.07)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'.75rem' }}>
          <div style={{ width:8, height:8, borderRadius:'50%', background:'#4ade80', boxShadow:'0 0 8px #4ade80' }} />
          <span style={{ color:'rgba(255,255,255,.7)', fontSize:'.82rem', fontWeight:600 }}>Live Session</span>
          <span style={{ color:'rgba(255,255,255,.3)', fontSize:'.75rem' }}>·</span>
          <span style={{ color:'rgba(255,255,255,.5)', fontSize:'.75rem', fontFamily:'monospace' }}>{fmt(elapsed)}</span>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:'.5rem' }}>
          <div style={{ width:28, height:28, borderRadius:7, background:'rgba(255,255,255,.06)',
            display:'flex', alignItems:'center', justifyContent:'center', fontSize:'.65rem' }}>🔒</div>
          <span style={{ fontSize:'.72rem', color:'rgba(255,255,255,.3)' }}>End-to-end encrypted</span>
        </div>
        <div style={{ fontSize:'.8rem', color:'rgba(255,255,255,.5)' }}>
          {doctorName} · {sessionType}
        </div>
      </div>

      {/* Main Area */}
      <div style={{ flex:1, display:'flex', gap:'1px', overflow:'hidden' }}>

        {/* Video Area */}
        <div style={{ flex:1, display:'flex', flexDirection:'column', padding:'1rem', gap:'1rem', position:'relative' }}>

          {/* Doctor Video (main) */}
          <div style={{ flex:1, borderRadius:16, background:'linear-gradient(135deg,#1a2744,#0f1a2e)',
            border:'1px solid rgba(255,255,255,.06)', display:'flex', flexDirection:'column',
            alignItems:'center', justifyContent:'center', position:'relative', overflow:'hidden', minHeight:0 }}>
            {/* Simulated video background */}
            <div style={{ position:'absolute', inset:0, background:'radial-gradient(ellipse at 50% 40%, rgba(74,143,181,.12), transparent 65%)' }} />
            <div style={{ fontSize:'5rem', marginBottom:'.75rem', position:'relative' }}>👩‍⚕️</div>
            <div style={{ position:'relative', textAlign:'center' }}>
              <strong style={{ display:'block', color:'rgba(255,255,255,.9)', fontSize:'1rem', fontWeight:700 }}>{doctorName}</strong>
              <span style={{ fontSize:'.75rem', color:'rgba(255,255,255,.4)' }}>{doctorSpec}</span>
            </div>
            {/* Connection quality indicator */}
            <div style={{ position:'absolute', top:'.8rem', right:'.8rem', display:'flex', gap:2 }}>
              {[1,2,3,4].map(b => (
                <div key={b} style={{ width:3, height: b*4+4, borderRadius:1,
                  background: b <= 3 ? '#4ade80' : 'rgba(255,255,255,.2)', alignSelf:'flex-end' }} />
              ))}
            </div>
            <div style={{ position:'absolute', bottom:'.8rem', left:'.8rem',
              background:'rgba(0,0,0,.4)', borderRadius:6, padding:'.25rem .55rem',
              fontSize:'.68rem', color:'rgba(255,255,255,.6)' }}>
              Camera On
            </div>
          </div>

          {/* Patient Self-View */}
          <div style={{ position:'absolute', bottom:'5.5rem', right:'1.8rem', width:140, height:105,
            borderRadius:12, background:'linear-gradient(135deg,#2e2e28,#1c1c18)',
            border:'2px solid rgba(255,255,255,.1)', display:'flex', flexDirection:'column',
            alignItems:'center', justifyContent:'center', overflow:'hidden', boxShadow:'0 8px 24px rgba(0,0,0,.4)' }}>
            {camOff ? (
              <div style={{ textAlign:'center' }}>
                <div style={{ fontSize:'1.5rem' }}>😶</div>
                <span style={{ fontSize:'.6rem', color:'rgba(255,255,255,.4)' }}>Camera off</span>
              </div>
            ) : (
              <>
                <div style={{ fontSize:'2rem' }}>😊</div>
                <span style={{ fontSize:'.65rem', color:'rgba(255,255,255,.5)', marginTop:'.25rem' }}>You</span>
              </>
            )}
          </div>
        </div>

        {/* Chat Panel */}
        {chatOpen && (
          <div style={{ width:280, background:'rgba(255,255,255,.03)', borderLeft:'1px solid rgba(255,255,255,.07)',
            display:'flex', flexDirection:'column' }}>
            <div style={{ padding:'.8rem 1rem', borderBottom:'1px solid rgba(255,255,255,.07)' }}>
              <strong style={{ color:'rgba(255,255,255,.8)', fontSize:'.84rem' }}>Session Chat</strong>
            </div>
            <div style={{ flex:1, overflowY:'auto', padding:'.8rem', display:'flex', flexDirection:'column', gap:'.6rem' }}>
              {messages.map((m, i) => (
                <div key={i} style={{
                  alignSelf: m.from === 'me' ? 'flex-end' : m.from === 'system' ? 'center' : 'flex-start',
                  maxWidth:'85%'
                }}>
                  {m.from === 'system' ? (
                    <span style={{ fontSize:'.65rem', color:'rgba(255,255,255,.3)', fontStyle:'italic' }}>{m.text}</span>
                  ) : (
                    <div style={{ padding:'.5rem .75rem', borderRadius: m.from === 'me' ? '12px 3px 12px 12px' : '3px 12px 12px 12px',
                      background: m.from === 'me' ? 'var(--sky)' : 'rgba(255,255,255,.08)',
                      fontSize:'.78rem', color:'rgba(255,255,255,.85)', lineHeight:1.5 }}>
                      {m.text}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div style={{ padding:'.6rem', borderTop:'1px solid rgba(255,255,255,.07)', display:'flex', gap:'.4rem' }}>
              <input value={input} onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMsg()}
                placeholder="Type a message…"
                style={{ flex:1, background:'rgba(255,255,255,.07)', border:'1px solid rgba(255,255,255,.1)',
                  borderRadius:8, padding:'.4rem .7rem', fontSize:'.78rem', color:'rgba(255,255,255,.8)',
                  outline:'none', fontFamily:'inherit' }} />
              <button onClick={sendMsg}
                style={{ width:30, height:30, borderRadius:8, background:'var(--sky)', border:'none',
                  color:'#fff', fontSize:'.7rem', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                ➤
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Controls Bar */}
      <div style={{ padding:'1rem 1.5rem', background:'rgba(255,255,255,.04)',
        borderTop:'1px solid rgba(255,255,255,.07)', display:'flex', alignItems:'center', justifyContent:'center', gap:'1rem' }}>

        {/* Mute */}
        <ControlBtn
          icon={muted ? '🔇' : '🎤'}
          label={muted ? 'Unmute' : 'Mute'}
          active={muted}
          onClick={() => setMuted(m => !m)}
        />
        {/* Camera */}
        <ControlBtn
          icon={camOff ? '📷' : '📹'}
          label={camOff ? 'Start Cam' : 'Stop Cam'}
          active={camOff}
          onClick={() => setCamOff(c => !c)}
        />
        {/* Chat */}
        <ControlBtn
          icon="💬"
          label="Chat"
          active={chatOpen}
          onClick={() => setChatOpen(c => !c)}
        />
        {/* Share Screen (mock) */}
        <ControlBtn
          icon="🖥️"
          label="Share"
          onClick={() => alert('Screen sharing requires browser permission. Available in production.')}
        />

        {/* End Call */}
        <button onClick={handleEnd}
          style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'.3rem',
            background:'var(--terra)', border:'none', borderRadius:12, padding:'.7rem 1.8rem',
            cursor:'pointer', transition:'all .2s', color:'#fff' }}
          onMouseEnter={e => e.currentTarget.style.background = '#d9432a'}
          onMouseLeave={e => e.currentTarget.style.background = 'var(--terra)'}>
          <span style={{ fontSize:'1.1rem' }}>📵</span>
          <span style={{ fontSize:'.65rem', fontWeight:700, fontFamily:'inherit' }}>End Session</span>
        </button>
      </div>

      {/* End Confirmation Modal */}
      {showEnd && (
        <div style={{ position:'absolute', inset:0, background:'rgba(0,0,0,.7)', display:'flex',
          alignItems:'center', justifyContent:'center', zIndex:10 }}>
          <div style={{ background:'#1c1c18', borderRadius:20, padding:'2rem', width:320,
            border:'1px solid rgba(255,255,255,.1)', textAlign:'center' }}>
            <div style={{ fontSize:'2.5rem', marginBottom:'.75rem' }}>📵</div>
            <h3 style={{ color:'rgba(255,255,255,.9)', fontFamily:'Fraunces,serif', marginBottom:'.5rem' }}>
              End this session?
            </h3>
            <p style={{ color:'rgba(255,255,255,.4)', fontSize:'.82rem', marginBottom:'1.5rem', lineHeight:1.5 }}>
              The session has been running for {fmt(elapsed)}. This action cannot be undone.
            </p>
            <div style={{ display:'flex', gap:'.7rem', justifyContent:'center' }}>
              <button onClick={() => setShowEnd(false)}
                style={{ padding:'.6rem 1.4rem', borderRadius:99, background:'rgba(255,255,255,.08)',
                  border:'1px solid rgba(255,255,255,.12)', color:'rgba(255,255,255,.7)',
                  fontFamily:'inherit', fontSize:'.84rem', cursor:'pointer' }}>
                Continue
              </button>
              <button onClick={confirmEnd}
                style={{ padding:'.6rem 1.4rem', borderRadius:99, background:'var(--terra)',
                  border:'none', color:'#fff', fontFamily:'inherit', fontSize:'.84rem',
                  fontWeight:700, cursor:'pointer' }}>
                End Session
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function ControlBtn({ icon, label, active, onClick }) {
  return (
    <button onClick={onClick}
      style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'.3rem',
        background: active ? 'rgba(196,99,74,.25)' : 'rgba(255,255,255,.07)',
        border: active ? '1px solid rgba(196,99,74,.4)' : '1px solid rgba(255,255,255,.08)',
        borderRadius:12, padding:'.7rem 1rem', cursor:'pointer', transition:'all .2s',
        minWidth:64 }}
      onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,.12)' }}
      onMouseLeave={e => { e.currentTarget.style.background = active ? 'rgba(196,99,74,.25)' : 'rgba(255,255,255,.07)' }}>
      <span style={{ fontSize:'1.1rem' }}>{icon}</span>
      <span style={{ fontSize:'.62rem', color:'rgba(255,255,255,.5)', fontFamily:'inherit', fontWeight:600 }}>{label}</span>
    </button>
  )
}
