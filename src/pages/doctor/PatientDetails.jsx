
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { doctorBridge } from '@utils/apiConfig'
import LoadingSpinner from '@components/shared/LoadingSpinner'
import { useApp } from '@context/AppContext'

export default function PatientDetails({ patientId, onBack }) {
  const [data, setData]         = useState(null)
  const [loading, setLoading]   = useState(true)
  const [tab, setTab]           = useState('overview')
  const [exporting, setExporting] = useState(false)
  const { showToast }           = useApp()

  useEffect(() => {
    doctorBridge.getPatientDetails(patientId)
      .then(setData)
      .catch(() => showToast('Failed to load patient details', 'error'))
      .finally(() => setLoading(false))
  }, [patientId])

  const exportPDF = async () => {
    setExporting(true)
    try {
      // Connect to: doctorAPI.getPatientPDF(patientId) when backend is ready
      await new Promise(r => setTimeout(r, 1200))
      showToast('PDF export ready once backend is connected.')
    } catch { showToast('Export failed', 'error') }
    finally { setExporting(false) }
  }

  const sharePDF = async () => {
    showToast('Share link copied to clipboard! (Backend needed)')
  }

  if (loading) return <LoadingSpinner text="Loading patient details..." />

  const { patient, appointments, moodHistory, treatmentPlan, notes } = data || {}

  const tabs = [
    { id:'overview',     label:'Overview' },
    { id:'appointments', label:'Appointments' },
    { id:'mood',         label:'Mood History' },
    { id:'treatment',    label:'Treatment Plan' },
    { id:'notes',        label:'Session Notes' },
  ]

  return (
    <div className="page">
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', gap:'1rem', marginBottom:'1.5rem' }}>
        <button className="btn btn-ghost" onClick={onBack} style={{ padding:'.45rem 1rem' }}>← Back</button>
        <div style={{ flex:1 }}>
          <h2 style={{ fontFamily:'Fraunces,serif', fontSize:'1.4rem', color:'var(--dark)' }}>{patient?.name}</h2>
          <span style={{ fontSize:'.78rem', color:'var(--muted)' }}>{patient?.info}</span>
        </div>
        <div style={{ display:'flex', gap:'.6rem' }}>
          <button className="btn btn-ghost" onClick={sharePDF} style={{ fontSize:'.8rem' }}>📤 Share</button>
          <button className="btn btn-sage" onClick={exportPDF} disabled={exporting} style={{ fontSize:'.8rem' }}>
            {exporting ? '⏳ Exporting...' : '📄 Export PDF'}
          </button>
        </div>
      </div>

      {/* Patient Card */}
      <div className="card" style={{ marginBottom:'1.1rem' }}>
        <div className="card-body" style={{ display:'flex', alignItems:'center', gap:'1.5rem' }}>
          <div style={{ width:64, height:64, borderRadius:'50%', background:'var(--sage-p)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.8rem', flexShrink:0 }}>
            {patient?.emoji || '😊'}
          </div>
          <div style={{ flex:1 }}>
            <div style={{ display:'flex', gap:'1.5rem', flexWrap:'wrap' }}>
              {[
                ['Name', patient?.name],
                ['Condition', patient?.info?.split('·')[0]?.trim()],
                ['Sessions', patient?.info?.match(/\d+/)?.[0] + ' sessions'],
                ['Status', patient?.stl],
              ].map(([label, val]) => (
                <div key={label}>
                  <div style={{ fontSize:'.65rem', color:'var(--muted)', textTransform:'uppercase', letterSpacing:'.05em' }}>{label}</div>
                  <div style={{ fontSize:'.88rem', fontWeight:700, color:'var(--dark)', marginTop:'.15rem' }}>{val}</div>
                </div>
              ))}
            </div>
          </div>
          <span className={`status ${patient?.st}`}>{patient?.stl}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs" style={{ marginBottom:'1.1rem' }}>
        {tabs.map(t => (
          <button key={t.id} className={`tab${tab===t.id?' on':''}`} onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'overview' && (
        <div className="g2">
          <div className="card">
            <div className="card-hd"><span className="card-title">Quick Stats</span></div>
            <div className="card-body">
              {[['📅','Total Sessions','12'],['😊','Avg Mood','7.4 / 10'],['📋','Plan Progress','68%'],['⭐','Patient Rating','4.8']].map(([ic,l,v]) => (
                <div key={l} style={{ display:'flex', alignItems:'center', gap:'.85rem', padding:'.6rem 0', borderBottom:'1px solid var(--bd)' }}>
                  <span style={{ fontSize:'1.1rem' }}>{ic}</span>
                  <span style={{ flex:1, fontSize:'.83rem', color:'var(--text)' }}>{l}</span>
                  <strong style={{ fontSize:'.88rem', color:'var(--dark)' }}>{v}</strong>
                </div>
              ))}
            </div>
          </div>
          <div className="card">
            <div className="card-hd"><span className="card-title">Mood Trend</span></div>
            <div className="card-body">
              <div style={{ display:'flex', gap:3, height:80, alignItems:'flex-end' }}>
                {(moodHistory || []).slice(-15).map((v, i) => (
                  <div key={i} style={{ flex:1, background:`rgba(74,124,89,${v/10})`, borderRadius:'3px 3px 0 0', height:`${v*10}%`, minWidth:6 }} />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'appointments' && (
        <div className="card">
          <div className="card-hd"><span className="card-title">Appointments History</span></div>
          <div className="card-body">
            {(appointments || []).map((a, i) => (
              <div key={i} className="appt">
                <div className="appt-date"><div className="d">{a.day}</div><div className="m">{a.month}</div></div>
                <div className="appt-info"><strong>{a.doctor}</strong><span>{a.spec}</span></div>
                <div className="appt-time">{a.time}</div>
                <span className="tag tag-s">Completed</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'mood' && (
        <div className="card">
          <div className="card-hd"><span className="card-title">Mood History (30 days)</span></div>
          <div className="card-body">
            <div style={{ display:'flex', gap:3, height:100, alignItems:'flex-end' }}>
              {(moodHistory || []).map((v, i) => (
                <div key={i} title={`Day ${i+1}: ${v}/10`}
                  style={{ flex:1, background:`rgba(74,124,89,${v/10})`, borderRadius:'3px 3px 0 0', height:`${v*10}%`, minWidth:4, cursor:'pointer' }} />
              ))}
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', marginTop:'.5rem', fontSize:'.7rem', color:'var(--muted)' }}>
              <span>1 Apr</span><span>30 Apr</span>
            </div>
          </div>
        </div>
      )}

      {tab === 'treatment' && (
        <div className="card">
          <div className="card-hd">
            <span className="card-title">Treatment Plan</span>
            <span className="card-link">68% complete</span>
          </div>
          <div className="card-body">
            {(treatmentPlan?.tasks || []).map((task, i) => (
              <div key={task.id} style={{ display:'flex', alignItems:'center', gap:'.85rem', padding:'.7rem 0', borderBottom:i<(treatmentPlan?.tasks?.length-1)?'1px solid var(--bd)':'none' }}>
                <div style={{ width:18, height:18, borderRadius:'50%', background:task.done?'var(--sage)':'transparent', border:`2px solid ${task.done?'var(--sage)':'var(--bd)'}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'.6rem', color:'#fff', flexShrink:0 }}>
                  {task.done && '✓'}
                </div>
                <div>
                  <strong style={{ fontSize:'.82rem', color:'var(--dark)', opacity:task.done?.6:1, textDecoration:task.done?'line-through':'none' }}>{task.title}</strong>
                  <span style={{ display:'block', fontSize:'.7rem', color:'var(--muted)' }}>{task.sub}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'notes' && (
        <div className="card">
          <div className="card-hd"><span className="card-title">Session Notes</span></div>
          <div className="card-body">
            {(notes || []).length === 0 ? (
              <p style={{ fontSize:'.85rem', color:'var(--muted)', textAlign:'center', padding:'1.5rem 0' }}>
                No session notes yet. Add them from the Session Notes tab.
              </p>
            ) : notes.map((n, i) => (
              <div key={i} style={{ padding:'.85rem 0', borderBottom:i<notes.length-1?'1px solid var(--bd)':'none' }}>
                <div style={{ fontSize:'.75rem', color:'var(--muted)', marginBottom:'.3rem' }}>{n.date}</div>
                <p style={{ fontSize:'.83rem', color:'var(--text)', lineHeight:1.6 }}>{n.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
