import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Logo from '@components/shared/Logo'
import { getAIWellnessReply } from '@services/aiService'

const FEATURES = [
  { icon:'🧠', title:'Expert Mental Health Care',    desc:'Connect with certified therapists and psychiatrists anytime, anywhere.' },
  { icon:'🤖', title:'AI Wellness Assistant', desc:'Your AI companion available 24/7 for emotional support and guidance.' },
  { icon:'📋', title:'Personalized Treatment Plans',    desc:'Evidence-based plans tailored to your unique needs and goals.' },
  { icon:'📅', title:'Effortless Booking',      desc:'Book video, voice, or in-person sessions in seconds.' },
  { icon:'💬', title:'Direct Communication',         desc:'Message your therapist directly and track progress around the clock.' },
  { icon:'🔒', title:'Complete Privacy & Security',   desc:'Your data is fully encrypted and protected to the highest security standards.' },
]

const STATS = [['12K+','Active Patients'],['350+','Certified Doctors'],['98%','Satisfaction Rate'],['24/7','Continuous Support']]

const STORIES = [
  { name:'Nour Al-Rashid',    avatar:'😊', role:'Patient · Anxiety',       rating:5, text:'I found a therapist who truly understood me. Three months later, I feel like myself again. MindCare changed my life.' },
  { name:'Dr. Amira Khaled', avatar:'👩‍⚕️', role:'Psychiatrist · Cairo', rating:5, text:'As a doctor, the platform is seamless. I can focus entirely on my patients without administrative headaches.' },
  { name:'Youssef M.',        avatar:'🌱', role:'Patient · Depression',     rating:5, text:'The AI assistant helped me through some really dark nights. Knowing support is always there means everything.' },
  { name:'Layla Hassan',       avatar:'💙', role:'Patient · PTSD',      rating:4, text:'I was hesitant at first, but the team was incredible. I now recommend MindCare to everyone I know.' },
]

function Stars({ count }) {
  return <span style={{ color:'#f59e0b', fontSize:'.9rem' }}>{'★'.repeat(count)}{'☆'.repeat(5-count)}</span>
}

function AIPreviewWidget({ onNeedLogin }) {
  const [input, setInput]     = useState('')
  const [messages, setMessages] = useState([
    { from:'ai', text:'Hi! How are you feeling today? 🌿' }
  ])
  const [loading, setLoading]   = useState(false)
  const [used, setUsed]         = useState(false) // whether the free message was used

  const send = async () => {
    const text = input.trim()
    if (!text || loading) return
    setInput('')

    if (used) {
      onNeedLogin()
      return
    }

    setMessages(m => [...m, { from:'me', text }])
    setLoading(true)
    setUsed(true)

    try {
      const reply = await getAIWellnessReply(text, [])
      setMessages(m => [...m, { from:'ai', text: reply }])
      setTimeout(() => {
        setMessages(m => [...m, {
          from:'notify',
          text:'💡 Sign in to continue chatting and unlock all platform features — it\'s free!'
        }])
      }, 1000)
    } catch {
      setMessages(m => [...m, { from:'ai', text:'I\'m here for you 💙' }])
    } finally {
      setLoading(false) }
  }

  return (
    <div className="splash-ai-widget">
      <div className="saw-header">
        <Logo size={28} showText={false} />
        <div>
          <strong>MindCare AI Assistant</strong>
          <span>● Always Online</span>
        </div>
        <span className="ai-badge">✨ AI</span>
      </div>

      <div className="saw-msgs">
        {messages.map((m, i) => (
          m.from === 'notify' ? (
            <div key={i} className="saw-notify" onClick={onNeedLogin}>
              {m.text}
            </div>
          ) : (
            <div key={i} className={`saw-msg ${m.from}`}>
              <div className="saw-bubble">{m.text}</div>
            </div>
          )
        ))}
        {loading && (
          <div className="saw-msg ai">
            <div className="typing-dots"><span/><span/><span/></div>
          </div>
        )}
      </div>

      <div className="saw-input">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder={used ? 'Sign in to continue...' : "Share how you're feeling..."}
          onClick={() => used && onNeedLogin()}
          readOnly={used}
        />
        <button onClick={used ? onNeedLogin : send} disabled={loading}>
          {used ? '🔐' : '➤'}
        </button>
      </div>
    </div>
  )
}

export default function SplashPage() {
  const navigate    = useNavigate()
  const [showLoginPrompt, setShowLoginPrompt] = useState(false)

  const handleNeedLogin = () => setShowLoginPrompt(true)

  return (
    <div className="splash-root">
      <div className="splash-orb splash-orb-1" />
      <div className="splash-orb splash-orb-2" />

      {showLoginPrompt && (
        <div className="splash-login-prompt">
          <div className="slp-inner">
            <span>🔐 Sign in to continue with MindCare AI and access all platform features</span>
            <div style={{ display:'flex', gap:'.6rem' }}>
              <button className="slp-btn-main" onClick={() => navigate('/register')}>Create Free Account</button>
              <button className="slp-btn-ghost" onClick={() => navigate('/login')}>Sign In</button>
              <button className="slp-close" onClick={() => setShowLoginPrompt(false)}>✕</button>
            </div>
          </div>
        </div>
      )}

      <nav className="splash-nav">
        <Logo size={36} />
        <div style={{ fontSize:'.8rem', color:'var(--muted)' }}>Mental Health Platform</div>
      </nav>

      <section className="splash-hero" style={{ paddingBottom:'3rem' }}>
        <div className="splash-badge">The #1 Mental Health Platform</div>
        <h1 className="splash-title">
          Your mental health<br />
          <span className="splash-title-accent">is our first priority.</span>
        </h1>
        <p className="splash-desc">
          MindCare brings together certified therapists and AI technology
          to deliver comprehensive mental health support — anytime, anywhere, fully confidential.
        </p>

        <AIPreviewWidget onNeedLogin={handleNeedLogin} />

        <div className="splash-stats" style={{ marginTop:'2.5rem' }}>
          {STATS.map(([n,l]) => (
            <div key={l} className="splash-stat">
              <strong>{n}</strong><span>{l}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="splash-about">
        <div className="splash-about-inner">
          <div className="splash-section-tag">About MindCare</div>
          <h2 className="splash-section-title">Why <em>MindCare</em>?</h2>
          <p className="splash-section-desc">
            We believe everyone deserves access to high-quality mental health care.
            We built a platform that combines cutting-edge technology with specialized medical professionals
            to deliver a comprehensive, comfortable, and secure healing experience for all.
          </p>
          <div className="splash-features">
            {FEATURES.map(f => (
              <div key={f.title} className="splash-feature-card">
                <div className="splash-feature-icon">{f.icon}</div>
                <div><h4>{f.title}</h4><p>{f.desc}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="splash-how">
        <div className="splash-section-tag" style={{ background:'rgba(255,255,255,.15)', color:'var(--cream)' }}>How It Works</div>
        <h2 className="splash-section-title" style={{ color:'var(--cream)', marginTop:'.5rem' }}>3 Simple Steps to Begin</h2>
        <div className="splash-steps">
          {[
            { n:'01', icon:'🔑', title:'Create Your Account',  desc:'Sign up as a patient or doctor in under a minute, for free.' },
            { n:'02', icon:'👨‍⚕️', title:'Find Your Therapist',  desc:"Browse profiles and choose the specialist who's right for you." },
            { n:'03', icon:'💙', title:'Begin Your Journey', desc:'Book your first session and track your progress every day.' },
          ].map(s => (
            <div key={s.n} className="splash-step">
              <div style={{ fontSize:'2rem', marginBottom:'.5rem' }}>{s.icon}</div>
              <div className="splash-step-num">{s.n}</div>
              <h4>{s.title}</h4><p>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── STORIES ── */}
      <section style={{ padding:'6rem 3rem', background:'var(--white)' }}>
        <div style={{ textAlign:'center', marginBottom:'3rem' }}>
          <div className="splash-section-tag">Real Stories</div>
          <h2 className="splash-section-title" style={{ marginTop:'.5rem' }}>What Our <em>Members</em> Say</h2>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))', gap:'1.2rem', maxWidth:1000, margin:'0 auto' }}>
          {STORIES.map(s => (
            <div key={s.name} className="splash-story-card">
              <Stars count={s.rating} />
              <p>"{s.text}"</p>
              <div className="splash-story-author">
                <div className="splash-story-avatar">{s.avatar}</div>
                <div>
                  <div className="splash-story-name">{s.name}</div>
                  <div className="splash-story-role">{s.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="splash-final-cta">
        <Logo size={48} showText={false} />
        <h2>Ready to begin your journey?</h2>
        <p>Join thousands of patients and doctors on MindCare today — completely free.</p>
        <button className="splash-cta splash-cta-final" onClick={() => navigate('/home')}>
          Start Your Journey →
        </button>
      </section>

      {/* ── FOOTER ── */}
      <footer className="splash-footer">
        <Logo size={32} textColor="var(--cream)" accentColor="var(--sage-l)" />
        <p>© 2025 MindCare. All rights reserved.</p>
      </footer>
    </div>
  )
}
