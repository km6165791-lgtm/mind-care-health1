import { useState, useEffect } from 'react'
import { patientBridge } from '@utils/apiConfig'
import { MOCK } from '@utils/mockData'
import LoadingSpinner from '@components/shared/LoadingSpinner'

const REVIEWS = [
  { name:'Nour Al-Rashid', rating:5, text:'Incredibly empathetic and professional. Changed my life completely.', date:'Mar 2025', avatar:'😊' },
  { name:'Youssef M.',      rating:5, text:'Best therapist I have worked with. Clear, structured, and compassionate.', date:'Feb 2025', avatar:'🌱' },
  { name:'Anonymous',       rating:4, text:'Very helpful sessions. Helped me develop real coping strategies.', date:'Jan 2025', avatar:'💙' },
]

function Stars({ count, size = '.88rem' }) {
  return <span style={{ color:'#f59e0b', fontSize:size }}>{'★'.repeat(count)}{'☆'.repeat(5 - count)}</span>
}

export default function DoctorProfilePage({ doctorId, onBack, onBook }) {
  const [doctor, setDoctor] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('about')

  useEffect(() => {
    patientBridge.getDoctorProfile(doctorId)
      .then(r => setDoctor(r.doctor || MOCK.doctors.find(d => d.id === doctorId) || MOCK.doctors[0]))
      .catch(() => setDoctor(MOCK.doctors.find(d => d.id === doctorId) || MOCK.doctors[0]))
      .finally(() => setLoading(false))
  }, [doctorId])

  if (loading) return <div className="page"><LoadingSpinner text="Loading profile…" /></div>
  if (!doctor) return null

  const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
  const availability = doctor.availability || 'Mon-Fri'

  return (
    <div className="page">
      {/* Back Button */}
      <button onClick={onBack}
        style={{ background:'none', border:'none', cursor:'pointer', display:'flex', alignItems:'center',
          gap:'.4rem', color:'var(--muted)', fontSize:'.8rem', fontWeight:600, marginBottom:'1.2rem',
          fontFamily:'inherit', padding:0 }}
        onMouseEnter={e => e.currentTarget.style.color = 'var(--dark)'}
        onMouseLeave={e => e.currentTarget.style.color = 'var(--muted)'}>
        ← Back to Doctors
      </button>

      {/* Profile Hero */}
      <div className="card" style={{ marginBottom:'1.1rem', overflow:'visible' }}>
        <div style={{ background:`linear-gradient(135deg,${doctor.grad || '#b7dfbb,#4a7c59'})`,
          borderRadius:'var(--r-l) var(--r-l) 0 0', padding:'2rem 1.8rem 3.5rem', position:'relative' }}>
          <div style={{ position:'absolute', bottom:'-40px', left:'1.8rem',
            width:80, height:80, borderRadius:'50%',
            background:`linear-gradient(135deg,${doctor.grad || '#b7dfbb,#4a7c59'})`,
            border:'4px solid #fff', display:'flex', alignItems:'center', justifyContent:'center',
            fontSize:'2.2rem', boxShadow:'var(--sh-m)' }}>
            {doctor.emoji}
          </div>
          <div style={{ display:'flex', justifyContent:'flex-end' }}>
            <button onClick={() => onBook && onBook(doctor.id)}
              style={{ padding:'.65rem 1.6rem', borderRadius:99, background:'var(--dark)',
                color:'var(--cream)', border:'none', fontFamily:'inherit', fontWeight:700,
                fontSize:'.84rem', cursor:'pointer', boxShadow:'0 4px 16px rgba(0,0,0,.2)' }}>
              Book Session →
            </button>
          </div>
        </div>

        <div style={{ padding:'3rem 1.8rem 1.5rem' }}>
          <h2 style={{ fontFamily:'Fraunces,serif', fontSize:'1.5rem', color:'var(--dark)', marginBottom:'.25rem' }}>
            {doctor.name}
          </h2>
          <div style={{ fontSize:'.85rem', color:'var(--sky)', fontWeight:600, marginBottom:'.75rem' }}>
            {doctor.spec}
          </div>

          <div style={{ display:'flex', flexWrap:'wrap', gap:'1.5rem', marginBottom:'1.2rem' }}>
            <div style={{ display:'flex', alignItems:'center', gap:'.4rem' }}>
              <Stars count={Math.round(parseFloat(doctor.rating) || 5)} />
              <span style={{ fontWeight:700, color:'var(--dark)', fontSize:'.84rem' }}>{doctor.rating}</span>
              <span style={{ color:'var(--muted)', fontSize:'.78rem' }}>({doctor.reviews} reviews)</span>
            </div>
            <div style={{ fontSize:'.82rem', color:'var(--muted)', display:'flex', alignItems:'center', gap:'.3rem' }}>
              🏥 {doctor.experience || '10+ years'} experience
            </div>
            <div style={{ fontSize:'.82rem', color:'var(--muted)', display:'flex', alignItems:'center', gap:'.3rem' }}>
              📅 Available: {availability}
            </div>
            {doctor.price && (
              <div style={{ fontSize:'.82rem', color:'var(--sage)', fontWeight:700, display:'flex', alignItems:'center', gap:'.3rem' }}>
                💵 ${doctor.price} / session
              </div>
            )}
          </div>

          {/* Tags */}
          <div style={{ display:'flex', flexWrap:'wrap', gap:'.4rem' }}>
            {(doctor.tags || []).map(t => (
              <span key={t} className="dc-tag" style={{ fontSize:'.75rem', padding:'.25rem .7rem' }}>{t}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', gap:'.4rem', marginBottom:'1.1rem', background:'var(--white)',
        padding:'.3rem', borderRadius:99, border:'1px solid var(--bd)', width:'fit-content' }}>
        {['about','schedule','reviews'].map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            style={{ padding:'.42rem 1.2rem', borderRadius:99, border:'none', fontFamily:'inherit',
              fontSize:'.8rem', fontWeight:700, cursor:'pointer', transition:'all .2s',
              background: activeTab === t ? 'var(--dark)' : 'transparent',
              color: activeTab === t ? '#fff' : 'var(--muted)' }}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* About Tab */}
      {activeTab === 'about' && (
        <div className="card">
          <div className="card-hd"><span className="card-title">About {doctor.name}</span></div>
          <div className="card-body">
            <p style={{ fontSize:'.84rem', color:'var(--text)', lineHeight:1.75, marginBottom:'1.5rem' }}>
              {doctor.bio || `${doctor.name} is a certified mental health professional specializing in ${doctor.spec}. With extensive experience helping patients overcome challenges and build resilience, they provide evidence-based treatment tailored to each individual's needs.`}
            </p>

            <h4 style={{ fontSize:'.82rem', fontWeight:700, color:'var(--dark)', marginBottom:'.75rem', fontFamily:'inherit', textTransform:'uppercase', letterSpacing:'.05em' }}>
              Areas of Expertise
            </h4>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'.5rem', marginBottom:'1.5rem' }}>
              {(doctor.tags || ['Anxiety', 'Depression', 'CBT']).map(t => (
                <div key={t} style={{ display:'flex', alignItems:'center', gap:'.5rem', fontSize:'.81rem', color:'var(--text)' }}>
                  <span style={{ width:6, height:6, borderRadius:'50%', background:'var(--sage)', flexShrink:0, display:'inline-block' }} />
                  {t}
                </div>
              ))}
            </div>

            <h4 style={{ fontSize:'.82rem', fontWeight:700, color:'var(--dark)', marginBottom:'.75rem', fontFamily:'inherit', textTransform:'uppercase', letterSpacing:'.05em' }}>
              Session Details
            </h4>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'.75rem' }}>
              {[
                ['📹', 'Video Sessions', 'Available'],
                ['🎙️', 'Voice Sessions', 'Available'],
                ['💬', 'Chat Sessions', 'Available'],
                ['🕐', 'Session Length', '50 minutes'],
                ['💳', 'Session Fee', `$${doctor.price || 150}`],
                ['🔒', 'Privacy', 'HIPAA Compliant'],
              ].map(([icon, label, val]) => (
                <div key={label} style={{ display:'flex', alignItems:'center', gap:'.65rem',
                  padding:'.75rem', background:'var(--cream)', borderRadius:'var(--r)', border:'1px solid var(--bd)' }}>
                  <span style={{ fontSize:'1rem' }}>{icon}</span>
                  <div>
                    <div style={{ fontSize:'.68rem', color:'var(--muted)', fontWeight:500 }}>{label}</div>
                    <div style={{ fontSize:'.78rem', fontWeight:700, color:'var(--dark)' }}>{val}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Schedule Tab */}
      {activeTab === 'schedule' && (
        <div className="card">
          <div className="card-hd"><span className="card-title">Available Times This Week</span></div>
          <div className="card-body">
            {DAYS.map(day => {
              const isAvail = availability.includes(day) || availability.toLowerCase().includes('mon') && day === 'Mon'
              const ALL_SLOTS = ['9:00 AM', '10:00 AM', '11:00 AM', '2:00 PM', '3:00 PM', '4:00 PM']
              const dayHash = day.charCodeAt(0) + day.charCodeAt(1)
              const slots = isAvail ? ALL_SLOTS.filter((_, i) => (dayHash + i) % 3 !== 0) : []
              return (
                <div key={day} style={{ marginBottom:'.85rem', paddingBottom:'.85rem', borderBottom:'1px solid var(--bd)' }}>
                  <div style={{ fontSize:'.78rem', fontWeight:700, color:'var(--dark)', marginBottom:'.5rem' }}>{day}</div>
                  {slots.length === 0 ? (
                    <span style={{ fontSize:'.75rem', color:'var(--muted)', fontStyle:'italic' }}>Not available</span>
                  ) : (
                    <div style={{ display:'flex', flexWrap:'wrap', gap:'.4rem' }}>
                      {slots.map(s => (
                        <button key={s} onClick={() => onBook && onBook(doctor.id)}
                          style={{ padding:'.3rem .8rem', borderRadius:99, border:'1.5px solid var(--bd)',
                            background:'var(--cream)', fontSize:'.73rem', fontWeight:600, cursor:'pointer',
                            transition:'all .2s', fontFamily:'inherit', color:'var(--dark)' }}
                          onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--sage)'; e.currentTarget.style.background = 'var(--sage-p)' }}
                          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--bd)'; e.currentTarget.style.background = 'var(--cream)' }}>
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
            <button onClick={() => onBook && onBook(doctor.id)}
              className="sub-btn" style={{ marginTop:'.5rem' }}>
              Book a Session →
            </button>
          </div>
        </div>
      )}

      {/* Reviews Tab */}
      {activeTab === 'reviews' && (
        <div className="card">
          <div className="card-hd">
            <span className="card-title">Patient Reviews</span>
            <div style={{ display:'flex', alignItems:'center', gap:'.4rem' }}>
              <Stars count={5} size=".8rem" />
              <span style={{ fontWeight:700, fontSize:'.84rem', color:'var(--dark)' }}>{doctor.rating}</span>
            </div>
          </div>
          <div className="card-body">
            {REVIEWS.map((r, i) => (
              <div key={i} style={{ paddingBottom:'1rem', marginBottom:'1rem',
                borderBottom: i < REVIEWS.length - 1 ? '1px solid var(--bd)' : 'none' }}>
                <div style={{ display:'flex', alignItems:'center', gap:'.7rem', marginBottom:'.5rem' }}>
                  <div style={{ width:34, height:34, borderRadius:'50%', background:'var(--sage-p)',
                    display:'flex', alignItems:'center', justifyContent:'center', fontSize:'.9rem' }}>
                    {r.avatar}
                  </div>
                  <div>
                    <strong style={{ fontSize:'.82rem', color:'var(--dark)', display:'block' }}>{r.name}</strong>
                    <div style={{ display:'flex', alignItems:'center', gap:'.4rem' }}>
                      <Stars count={r.rating} size=".75rem" />
                      <span style={{ fontSize:'.68rem', color:'var(--muted)' }}>{r.date}</span>
                    </div>
                  </div>
                </div>
                <p style={{ fontSize:'.8rem', color:'var(--text)', lineHeight:1.6, fontStyle:'italic' }}>
                  "{r.text}"
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Book CTA */}
      <div style={{ marginTop:'1.2rem', padding:'1.5rem', background:'linear-gradient(135deg,var(--sage-p),var(--sky-p))',
        borderRadius:'var(--r-l)', border:'1px solid rgba(74,124,89,.15)', textAlign:'center' }}>
        <p style={{ fontSize:'.88rem', color:'var(--text)', marginBottom:'1rem', lineHeight:1.6 }}>
          Ready to start your journey with <strong>{doctor.name}</strong>?
        </p>
        <button onClick={() => onBook && onBook(doctor.id)}
          style={{ padding:'.75rem 2rem', borderRadius:99, background:'var(--dark)',
            color:'var(--cream)', border:'none', fontFamily:'inherit', fontWeight:700,
            fontSize:'.88rem', cursor:'pointer' }}>
          Book Your First Session →
        </button>
      </div>
    </div>
  )
}
