import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useAuth } from '@context/AuthContext'
import { useApp } from '@context/AppContext'
import { useApi } from '@hooks/useApi'
import { patientBridge, authBridge } from '@utils/apiConfig'
import { MOCK } from '@utils/mockData'
import PatientMessages from '@components/patient/PatientMessages'
import MentalHealthAssessment from '@components/patient/MentalHealthAssessment'
import Modal from '@components/shared/Modal'
import LoadingSpinner from '@components/shared/LoadingSpinner'
import Logo from '@components/shared/Logo'
import DoctorsList from './DoctorsList'
import DoctorProfilePage from './DoctorProfilePage'
import VideoSessionPage from '@pages/VideoSessionPage'
import NotificationsPage from '@pages/NotificationsPage'

const NAV = [
  { id:'dashboard',    icon:'⊞',  label:'Dashboard' },
  { id:'assessment',   icon:'🧠', label:'Mental Check-in' },
  { id:'appointments', icon:'📅', label:'Appointments' },
  { id:'doctors',      icon:'👨‍⚕️', label:'Find Doctors' },
  { id:'mood',         icon:'🌤', label:'Mood Tracker' },
  { id:'messages',     icon:'💬', label:'Messages', badge:2 },
  { id:'treatment',    icon:'📋', label:'Treatment Plan' },
  { id:'qa',           icon:'❓', label:'Q&A Board' },
  { id:'rate',         icon:'⭐', label:'Rate Doctor' },
  { id:'profile',      icon:'👤', label:'My Profile' },
]

// ── Dashboard 
function PageDashboard({ openModal, onJoinSession, onStartAssessment }) {
  const { data, loading, execute } = useApi(patientBridge.getDashboard)
  useEffect(() => { execute().catch(() => {}) }, [])
  const d = data || MOCK.patient.dashboard

  return (
    <div className="page">
      <div className="banner" style={{ background:'linear-gradient(135deg,var(--sage),var(--sage-l))' }}>
        <div className="bn-txt">
          <h2>Good morning 🌿</h2>
          <p>You have upcoming sessions this week. Keep going!</p>
        </div>
        <button className="btn" style={{ background:'rgba(255,255,255,.2)', color:'#fff' }} onClick={() => openModal('book')}>
          + Book Session
        </button>
      </div>
      {loading ? <LoadingSpinner /> : (
        <>
          <div className="stats-row">
            {[
              ['📅','Sessions', d.sessionCount, 'This month','var(--sage-p)'],
              ['😊','Mood Score', d.moodScore, d.moodTrend||'+0.8 this week','rgba(74,143,181,.1)'],
              ['📋','Plan Progress', `${d.planProgress}%`, '3 tasks left','rgba(201,151,58,.1)'],
              ['💬','AI Chats', d.aiChats, 'This month','rgba(196,99,74,.08)'],
            ].map(([ic,lb,val,sub,bg]) => (
              <div key={lb} className="stat-card">
                <div className="s-icon" style={{ background:bg }}>{ic}</div>
                <div><div className="s-lbl">{lb}</div><div className="s-val">{val}</div><div className="s-sub">{sub}</div></div>
              </div>
            ))}
          </div>

          {/* Mental Health Check-in CTA */}
          <div onClick={onStartAssessment} style={{
            background: 'linear-gradient(135deg, #1a2744 0%, #243258 100%)',
            borderRadius: 'var(--r-l)', padding: '1.4rem 1.8rem',
            display: 'flex', alignItems: 'center', gap: '1.2rem',
            marginBottom: '1.4rem', cursor: 'pointer',
            transition: 'all .25s', position: 'relative', overflow: 'hidden',
            boxShadow: '0 8px 24px rgba(26,39,68,.25)',
          }}>
            <div style={{ position: 'absolute', right: -20, top: -20, width: 140, height: 140, borderRadius: '50%', background: 'rgba(255,255,255,.04)' }} />
            <div style={{ width: 52, height: 52, borderRadius: 14, background: 'rgba(74,124,89,.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', flexShrink: 0 }}>🧠</div>
            <div style={{ flex: 1, position: 'relative' }}>
              <div style={{ fontSize: '.65rem', fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--sage-l)', marginBottom: '.25rem' }}>Periodic Check-in</div>
              <strong style={{ display: 'block', color: 'var(--cream)', fontFamily: 'Fraunces, serif', fontSize: '1.05rem', marginBottom: '.25rem' }}>
                Start Your Mental Health Assessment
              </strong>
              <p style={{ color: 'rgba(255,255,255,.5)', fontSize: '.75rem', margin: 0 }}>PHQ-9 & GAD-7 · Clinically validated · ~5 minutes</p>
            </div>
            <div style={{ color: 'var(--sage-l)', fontSize: '1.3rem', position: 'relative' }}>→</div>
          </div>

          <div className="g2">
            <div className="card">
              <div className="card-hd"><span className="card-title">Upcoming Sessions</span><button className="card-link">View all</button></div>
              <div className="card-body">
                {d.upcomingSessions.map((s,i) => (
                  <div key={i} className={`appt${s.hi?' hi':''}`}>
                    <div className="appt-date"><div className="d">{s.day}</div><div className="m">{s.month}</div></div>
                    <div className="appt-info"><strong>{s.doctor}</strong><span>{s.spec}</span></div>
                    <div className="appt-time">{s.time}</div>
                    {s.hi && (
                      <button className="sm-btn" style={{ background:'var(--sage)', marginLeft:'.3rem' }}
                        onClick={() => onJoinSession && onJoinSession({ doctor:s.doctor, spec:s.spec, type:'Video Session' })}>
                        Join
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="card">
              <div className="card-hd"><span className="card-title">This Week's Mood</span></div>
              <div className="card-body">
                <div className="mood-week">
                  {d.weekMood.map(({ day, emoji, cls }, i) => (
                    <div key={i} className="md"><span className="dl">{day}</span><div className={`mc ${cls}`}>{emoji}</div></div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function PageAppointments({ openModal, onJoinSession }) {
  const { data, loading, execute } = useApi(patientBridge.getAppointments)
  const [rescheduling, setRescheduling] = useState(null)
  const { showToast } = useApp()

  useEffect(() => { execute().catch(() => {}) }, [])
  const appts = data?.appointments || MOCK.patient.appointments

  const cancel = async (id) => {
    if (!confirm('Cancel this appointment?')) return
    try {
      await patientBridge.cancelAppointment(id)
      showToast('Appointment cancelled')
      execute()
    } catch { showToast('Failed to cancel', 'error') }
  }

  const reschedule = async (id, newDate, newTime) => {
    try {
      await patientBridge.rescheduleAppointment(id, { date: newDate, time: newTime })
      showToast('Appointment rescheduled!')
      setRescheduling(null)
      execute()
    } catch { showToast('Failed to reschedule', 'error') }
  }

  return (
    <div className="page">
      <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:'1.2rem' }}>
        <button className="btn btn-sage" onClick={() => openModal('book')}>+ Book New Session</button>
      </div>
      {loading ? <LoadingSpinner /> : (
        <div className="card">
          <div className="card-hd"><span className="card-title">Upcoming Appointments</span></div>
          <div className="card-body">
            {appts.map((s, i) => (
              <div key={s.id||i}>
                <div className={`appt${s.hi?' hi':''}`}>
                  <div className="appt-date"><div className="d">{s.day}</div><div className="m">{s.month}</div></div>
                  <div className="appt-info"><strong>{s.doctor}</strong><span>{s.spec}</span></div>
                  <div className="appt-time">{s.time}</div>
                  {s.hi && (
                    <button className="sm-btn" style={{ background:'var(--sage)' }}
                      onClick={() => onJoinSession && onJoinSession({ doctor:s.doctor, spec:s.spec, type:'Video Session' })}>
                      Join
                    </button>
                  )}
                  <button className="sm-btn" onClick={() => setRescheduling(rescheduling===s.id?null:s.id)}>Reschedule</button>
                  <button className="sm-btn" style={{ background:'var(--terra)', marginLeft:'.3rem' }} onClick={() => cancel(s.id)}>Cancel</button>
                </div>
                {rescheduling === s.id && (
                  <div style={{ padding:'.85rem', background:'var(--cream)', borderRadius:'var(--r)', margin:'.4rem 0 .6rem', border:'1px solid var(--bd)' }}>
                    <div className="g2" style={{ gap:'.7rem' }}>
                      <div className="f-group" style={{ marginBottom:0 }}>
                        <div className="f-label">New Date</div>
                        <input type="date" className="f-input" id={`date-${s.id}`} min={new Date().toISOString().split('T')[0]} />
                      </div>
                      <div className="f-group" style={{ marginBottom:0 }}>
                        <div className="f-label">New Time</div>
                        <select className="f-input" id={`time-${s.id}`}>
                          {['09:00','11:00','14:00','16:00','19:00'].map(t => <option key={t}>{t}</option>)}
                        </select>
                      </div>
                    </div>
                    <button className="btn btn-sage" style={{ marginTop:'.7rem', fontSize:'.8rem' }}
                      onClick={() => reschedule(s.id, document.getElementById(`date-${s.id}`).value, document.getElementById(`time-${s.id}`).value)}>
                      Confirm Reschedule
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function PageMood() {
  const [selected, setSelected] = useState(null)
  const [note, setNote]         = useState('')
  const [saving, setSaving]     = useState(false)
  const { showToast }           = useApp()

  const logMood = async () => {
    if (!selected) return
    setSaving(true)
    try {
      await patientBridge.logMood({ score:selected.score, label:selected.label, note })
      showToast('Mood logged! ✅')
      setNote(''); setSelected(null)
    } catch { showToast('Failed', 'error') }
    finally { setSaving(false) }
  }

  return (
    <div className="page">
      <div className="card" style={{ marginBottom:'1.1rem' }}>
        <div className="card-hd"><span className="card-title">How are you feeling right now?</span></div>
        <div className="card-body">
          <div style={{ display:'flex', justifyContent:'space-around', flexWrap:'wrap', gap:'1rem' }}>
            {[['😄','Great',5],['😊','Good',4],['😐','Neutral',3],['😟','Not great',2],['😔','Low',1]].map(([emoji,label,score]) => (
              <div key={label} onClick={() => setSelected({ emoji, label, score })}
                className="mood-pick"
                style={{ border:`1.5px solid ${selected?.label===label?'var(--sage)':'var(--bd)'}`, background:selected?.label===label?'var(--sage-p)':'' }}>
                <div style={{ fontSize:'1.6rem' }}>{emoji}</div>
                <div style={{ fontSize:'.72rem', fontWeight:700, color:selected?.label===label?'var(--sage)':'var(--muted)', marginTop:'.3rem' }}>{label}</div>
              </div>
            ))}
          </div>
          {selected && <textarea className="f-input" value={note} onChange={e=>setNote(e.target.value)} placeholder="What's on your mind? (optional)" style={{ minHeight:80, marginTop:'1rem' }} />}
          {selected && <button className="sub-btn" onClick={logMood} disabled={saving} style={{ marginTop:'.5rem' }}>{saving?'Saving…':'Log Mood ✓'}</button>}
        </div>
      </div>
      <div className="card">
        <div className="card-hd"><span className="card-title">Mood This Month</span></div>
        <div className="card-body">
          <div style={{ display:'flex', gap:3, height:80, alignItems:'flex-end' }}>
            {MOCK.patient.moodHistory.map((v,i) => (
              <div key={i} style={{ flex:1, background:`rgba(74,124,89,${v/10})`, borderRadius:'3px 3px 0 0', height:`${v*10}%`, minWidth:4 }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function PageTreatment() {
  const { data, loading, execute } = useApi(patientBridge.getTreatmentPlan)
  useEffect(() => { execute().catch(()=>{}) }, [])
  const tasks   = data?.tasks || MOCK.patient.treatmentTasks
  const [checked, setChecked] = useState(() => tasks.filter(t=>t.done).map(t=>t.id))
  const progress = tasks.length ? Math.round((checked.length/tasks.length)*100) : 0

  const toggle = async (id) => {
    const next = checked.includes(id) ? checked.filter(x=>x!==id) : [...checked, id]
    setChecked(next)
    await patientBridge.updateTaskStatus(id, next.includes(id)).catch(()=>{})
  }

  return (
    <div className="page">
      {loading ? <LoadingSpinner /> : (
        <div className="card">
          <div className="card-hd"><span className="card-title">Current Treatment Plan</span><span className="card-link">{progress}% complete</span></div>
          <div className="card-body">
            <div style={{ height:6, background:'var(--bd)', borderRadius:99, marginBottom:'1.2rem' }}>
              <div style={{ height:'100%', width:`${progress}%`, background:'var(--sage)', borderRadius:99, transition:'width .4s' }} />
            </div>
            {tasks.map((task, i) => (
              <div key={task.id} style={{ display:'flex', alignItems:'center', gap:'.85rem', padding:'.7rem 0', borderBottom:i<tasks.length-1?'1px solid var(--bd)':'none' }}>
                <div onClick={() => toggle(task.id)}
                  style={{ width:21, height:21, borderRadius:'50%', flexShrink:0, cursor:'pointer', transition:'all .2s', display:'flex', alignItems:'center', justifyContent:'center',
                    border:`2px solid ${checked.includes(task.id)?'var(--sage)':'var(--bd)'}`,
                    background:checked.includes(task.id)?'var(--sage)':'', fontSize:'.65rem', color:'#fff' }}>
                  {checked.includes(task.id) && '✓'}
                </div>
                <div>
                  <strong style={{ display:'block', fontSize:'.81rem', fontWeight:700, color:'var(--dark)', textDecoration:checked.includes(task.id)?'line-through':'none', opacity:checked.includes(task.id)?.6:1 }}>{task.title}</strong>
                  <span style={{ fontSize:'.7rem', color:'var(--muted)' }}>{task.sub}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function PageQA() {
  const { data, loading, execute } = useApi(patientBridge.getQAQuestions)
  useEffect(() => { execute().catch(()=>{}) }, [])
  const [question, setQuestion] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [votes, setVotes] = useState({})
  const { showToast } = useApp()

  const submit = async () => {
    if (!question.trim()) return
    setSubmitting(true)
    try {
      await patientBridge.submitQuestion({ question })
      showToast('Question submitted!')
      setQuestion('')
      execute()
    } catch { showToast('Failed', 'error') }
    finally { setSubmitting(false) }
  }

  const vote = async (id) => {
    setVotes(v => ({ ...v, [id]: !v[id] }))
    await patientBridge.voteQuestion(id, 'up').catch(()=>{})
  }

  const questions = data?.questions || MOCK.patient.qaQuestions

  return (
    <div className="page">
      <div className="card" style={{ marginBottom:'1.1rem' }}>
        <div className="card-hd"><span className="card-title">Ask a Question</span></div>
        <div className="card-body">
          <textarea className="f-input" value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Ask our specialists anything about mental health…" style={{ minHeight:80 }} />
          <button className="sub-btn" disabled={!question.trim()||submitting} onClick={submit} style={{ marginTop:'.5rem' }}>
            {submitting?'Submitting…':'Submit Question'}
          </button>
        </div>
      </div>
      <div className="card">
        <div className="card-hd"><span className="card-title">Recent Questions</span></div>
        <div className="card-body">
          {loading ? <LoadingSpinner size="sm" /> : questions.map((item, i) => (
            <div key={item.id} style={{ padding:'.85rem 0', borderBottom:i<questions.length-1?'1px solid var(--bd)':'none' }}>
              <p style={{ fontSize:'.83rem', fontWeight:700, color:'var(--dark)', marginBottom:'.4rem' }}>{item.q}</p>
              <p style={{ fontSize:'.78rem', color:'var(--muted)', lineHeight:1.55, marginBottom:'.5rem' }}>{item.a}</p>
              <button onClick={() => vote(item.id)} style={{ background:'none', border:'none', cursor:'pointer', fontSize:'.75rem', color:votes[item.id]?'var(--sage)':'var(--muted)', fontWeight:600 }}>
                👍 {item.votes + (votes[item.id]?1:0)} helpful
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function PageRateDoctor() {
  const [rating, setRating]     = useState(0)
  const [hover, setHover]       = useState(0)
  const [doctor, setDoctor]     = useState('dr1')
  const [comment, setComment]   = useState('')
  const [suggestion, setSuggestion] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted]   = useState(false)
  const { showToast }           = useApp()

  const submit = async () => {
    if (!rating) return
    setSubmitting(true)
    try {
      await patientBridge.rateDoctor(doctor, { rating, comment, suggestion })
      showToast('Rating submitted! Thank you 🌿')
      setSubmitted(true)
    } catch { showToast('Failed to submit rating', 'error') }
    finally { setSubmitting(false) }
  }

  if (submitted) return (
    <div className="page">
      <div className="card" style={{ textAlign:'center', padding:'2.5rem' }}>
        <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>🌟</div>
        <h3 style={{ fontFamily:'Fraunces,serif', marginBottom:'.5rem' }}>Thank you for your feedback!</h3>
        <p style={{ color:'var(--muted)', fontSize:'.88rem' }}>Your rating helps other patients find the right therapist.</p>
        <button className="btn btn-sage" style={{ marginTop:'1.5rem' }} onClick={() => { setSubmitted(false); setRating(0); setComment(''); setSuggestion('') }}>
          Rate Another Doctor
        </button>
      </div>
    </div>
  )

  return (
    <div className="page">
      <div className="card">
        <div className="card-hd"><span className="card-title">Rate Your Doctor</span></div>
        <div className="card-body">
          <div className="f-group">
            <div className="f-label">Select Doctor</div>
            <select className="f-input" value={doctor} onChange={e=>setDoctor(e.target.value)}>
              <option value="dr1">Dr. Sarah Ahmed — Clinical Psychologist</option>
              <option value="dr2">Dr. Omar Hassan — CBT Therapist</option>
            </select>
          </div>

          <div className="f-group">
            <div className="f-label">Your Rating</div>
            <div style={{ display:'flex', gap:'.5rem', margin:'.3rem 0' }}>
              {[1,2,3,4,5].map(n => (
                <button key={n} onClick={() => setRating(n)} onMouseEnter={() => setHover(n)} onMouseLeave={() => setHover(0)}
                  style={{ background:'none', border:'none', cursor:'pointer', fontSize:'1.8rem', transition:'transform .15s', transform: n<=(hover||rating)?'scale(1.15)':'scale(1)' }}>
                  {n<=(hover||rating) ? '★' : '☆'}
                </button>
              ))}
              {rating > 0 && <span style={{ alignSelf:'center', fontSize:'.82rem', color:'var(--muted)', marginRight:'.5rem' }}>
                {['','Poor','Fair','Good','Very Good','Excellent'][rating]}
              </span>}
            </div>
          </div>

          <div className="f-group">
            <div className="f-label">Your Experience</div>
            <textarea className="f-input" value={comment} onChange={e=>setComment(e.target.value)} placeholder="Tell us about your experience with this doctor..." style={{ minHeight:90 }} />
          </div>

          <div className="f-group">
            <div className="f-label">Suggestions for Improvement (Optional)</div>
            <textarea className="f-input" value={suggestion} onChange={e=>setSuggestion(e.target.value)} placeholder="Any suggestions to improve our platform or doctor services?" style={{ minHeight:70 }} />
          </div>

          <button className="sub-btn" onClick={submit} disabled={!rating||submitting} style={{ marginTop:'.5rem' }}>
            {submitting ? 'Submitting…' : 'Submit Rating ⭐'}
          </button>
        </div>
      </div>
    </div>
  )
}

function PageProfile() {
  const { user, updateUser } = useAuth()
  const { showToast }        = useApp()
  const [saving, setSaving]  = useState(false)
  const [avatar, setAvatar]  = useState(user?.avatar || null)
  const fileRef              = useRef()

  const { register, handleSubmit } = useForm({
    defaultValues: {
      name:        user?.name        || MOCK.patient.profile.name,
      email:       user?.email       || MOCK.patient.profile.email,
      phone:       user?.phone       || MOCK.patient.profile.phone,
      dateOfBirth: user?.dateOfBirth || MOCK.patient.profile.dateOfBirth,
      bio:         user?.bio         || '',
      emergencyContact: user?.emergencyContact || '',
    }
  })

  const onSave = async (formData) => {
    setSaving(true)
    try {
      await patientBridge.updateProfile({ ...formData, avatar })
      updateUser({ ...formData, avatar })
      showToast('Profile updated successfully!')
    } catch { showToast('Failed to save', 'error') }
    finally { setSaving(false) }
  }

  const onAvatarChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    try {
      const res = await authBridge.uploadAvatar(file)
      setAvatar(res.avatarUrl)
      updateUser({ avatar: res.avatarUrl })
      showToast('Photo updated!')
    } catch { showToast('Failed to upload photo', 'error') }
  }

  return (
    <div className="page">
      <div className="card">
        <div className="card-hd"><span className="card-title">My Profile</span></div>
        <div className="card-body">
          {/* Avatar */}
          <div style={{ display:'flex', alignItems:'center', gap:'1.2rem', marginBottom:'1.8rem' }}>
            <div style={{ position:'relative' }}>
              <div style={{ width:72, height:72, borderRadius:'50%', background:'linear-gradient(135deg,var(--sage),var(--sky))', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'2rem', overflow:'hidden' }}>
                {avatar ? <img src={avatar} alt="avatar" style={{ width:'100%', height:'100%', objectFit:'cover' }} /> : '😊'}
              </div>
              <button onClick={() => fileRef.current?.click()}
                style={{ position:'absolute', bottom:0, right:0, width:24, height:24, borderRadius:'50%', background:'var(--sage)', border:'2px solid #fff', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', fontSize:'.65rem', color:'#fff' }}>
                ✏️
              </button>
              <input ref={fileRef} type="file" accept="image/*" style={{ display:'none' }} onChange={onAvatarChange} />
            </div>
            <div>
              <strong style={{ display:'block', fontSize:'1rem', fontWeight:700, color:'var(--dark)' }}>{user?.name || 'Patient'}</strong>
              <span style={{ fontSize:'.8rem', color:'var(--muted)' }}>Patient · {user?.email}</span>
              <div style={{ fontSize:'.72rem', color:'var(--sage)', marginTop:'.2rem', cursor:'pointer' }} onClick={() => fileRef.current?.click()}>
                Change photo
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSave)}>
            <div className="g2">
              <div className="f-group"><div className="f-label">Full Name</div><input className="f-input" {...register('name')} /></div>
              <div className="f-group"><div className="f-label">Email</div><input className="f-input" type="email" {...register('email')} /></div>
              <div className="f-group"><div className="f-label">Phone</div><input className="f-input" {...register('phone')} /></div>
              <div className="f-group"><div className="f-label">Date of Birth</div><input className="f-input" type="date" {...register('dateOfBirth')} /></div>
              <div className="f-group"><div className="f-label">Emergency Contact</div><input className="f-input" placeholder="Name & phone number" {...register('emergencyContact')} /></div>
            </div>
            <div className="f-group">
              <div className="f-label">About Me (Optional)</div>
              <textarea className="f-input" placeholder="Brief description about yourself..." style={{ minHeight:70 }} {...register('bio')} />
            </div>
            <button type="submit" className="sub-btn" disabled={saving} style={{ marginTop:'.5rem' }}>
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default function PatientDashboard() {
  const [page, setPage]             = useState('dashboard')
  const [modal, setModal]           = useState(null)
  const [videoSession, setVideoSession] = useState(null)
  const [viewDoctorId, setViewDoctorId] = useState(null)
  const { user, logout }            = useAuth()
  const navigate                    = useNavigate()

  const handleLogout = async () => { await logout(); navigate('/', { replace:true }) }
  const titles = { dashboard:'Dashboard', assessment:'Mental Health Check-in', appointments:'Appointments', doctors:'Find Doctors', mood:'Mood Tracker', messages:'Messages', treatment:'Treatment Plan', qa:'Q&A Board', rate:'Rate Doctor', profile:'My Profile', notifications:'Notifications' }

  const unreadNotifs = MOCK.patient.notifications.filter(n => !n.read).length

  // Full-screen video session
  if (videoSession) {
    return <VideoSessionPage session={videoSession} onEnd={() => setVideoSession(null)} />
  }

  return (
    <div style={{ display:'flex' }}>
      <aside className="sidebar" style={{ background:'var(--dark)' }}>
        <div className="sb-logo"><Logo size={30} textColor="var(--cream)" accentColor="var(--sage-l)" /></div>
        <div className="sb-user">
          <div className="sb-ava" style={{ background:'linear-gradient(135deg,var(--sage),var(--sky))', overflow:'hidden' }}>
            {user?.avatar ? <img src={user.avatar} alt="avatar" style={{ width:'100%', height:'100%', objectFit:'cover' }} /> : '😊'}
          </div>
          <div className="sb-info"><strong>{user?.name || 'Patient'}</strong><span>Patient</span></div>
          <div className="sb-dot" />
        </div>
        <nav className="nav-sec">
          <div className="nav-lbl">Navigation</div>
          {NAV.map((item) => (
            <button key={item.id} className={`nav-a${page===item.id?' on':''}`} onClick={() => { setPage(item.id); setViewDoctorId(null) }}
              style={page===item.id ? { background:'rgba(74,124,89,.15)' } : {}}>
              <span className="nav-ic">{item.icon}</span>
              {item.label}
              {item.badge && <span className="nav-badge" style={{ background:'var(--sage)' }}>{item.badge}</span>}
              {page===item.id && <span style={{ position:'absolute', left:0, top:'50%', transform:'translateY(-50%)', width:3, height:'60%', borderRadius:'0 3px 3px 0', background:'var(--sage)' }} />}
            </button>
          ))}
        </nav>
        <div className="sb-foot">
          <button className="nav-a" onClick={handleLogout}>← Sign Out</button>
        </div>
      </aside>

      <main className="main">
        <div className="topbar">
          <div><h1>{titles[page] || 'Find Doctors'}</h1><span>MindCare · Patient Portal</span></div>
          <div className="tb-r">
            <button className="ic-btn" onClick={() => { setPage('notifications'); setViewDoctorId(null) }} style={{ position:'relative' }}>
              {unreadNotifs > 0 && <div className="notif-dot" />}
              🔔
            </button>
            <button className="ic-btn" onClick={() => setPage('profile')}>⚙️</button>
          </div>
        </div>
        <div className="content">
          {page==='dashboard'     && <PageDashboard openModal={setModal} onJoinSession={setVideoSession} onStartAssessment={() => setPage('assessment')} />}
          {page==='assessment'    && <MentalHealthAssessment onBackToDashboard={() => setPage('dashboard')} />}
          {page==='appointments'  && <PageAppointments openModal={setModal} onJoinSession={setVideoSession} />}
          {page==='doctors'       && !viewDoctorId && (
            <DoctorsList
              onBook={(id) => setModal('book')}
              onViewProfile={(id) => setViewDoctorId(id)}
            />
          )}
          {page==='doctors'       && viewDoctorId && (
            <DoctorProfilePage
              doctorId={viewDoctorId}
              onBack={() => setViewDoctorId(null)}
              onBook={(id) => { setViewDoctorId(null); setModal('book') }}
            />
          )}
          {page==='mood'          && <PageMood />}
          {page==='messages'      && <PatientMessages />}
          {page==='treatment'     && <PageTreatment />}
          {page==='qa'            && <PageQA />}
          {page==='rate'          && <PageRateDoctor />}
          {page==='profile'       && <PageProfile />}
          {page==='notifications' && <NotificationsPage role="patient" />}
        </div>
      </main>

      {modal && <Modal type={modal} onClose={() => setModal(null)} />}
    </div>
  )
}
