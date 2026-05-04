import { useState } from 'react'
import { MOCK } from '@utils/mockData'

const TYPE_META = {
  appointment: { icon: '📅', color: 'rgba(74,143,181,.1)',  accent: 'var(--sky)'   },
  message:     { icon: '💬', color: 'rgba(74,124,89,.1)',   accent: 'var(--sage)'  },
  plan:        { icon: '📋', color: 'rgba(201,151,58,.1)',  accent: 'var(--gold)'  },
  system:      { icon: '🔔', color: 'rgba(28,28,24,.06)',   accent: 'var(--muted)' },
  patient:     { icon: '👥', color: 'rgba(74,143,181,.1)',  accent: 'var(--sky)'   },
}

export default function NotificationsPage({ role = 'patient' }) {
  const mockNotifs = role === 'doctor'
    ? MOCK.doctor.notifications
    : MOCK.patient.notifications

  const [notifs, setNotifs] = useState(mockNotifs)
  const [filter, setFilter] = useState('all')

  const unreadCount = notifs.filter(n => !n.read).length

  const markAllRead = () => setNotifs(n => n.map(x => ({ ...x, read: true })))
  const markRead    = (id) => setNotifs(n => n.map(x => x.id === id ? { ...x, read: true } : x))
  const remove      = (id) => setNotifs(n => n.filter(x => x.id !== id))

  const filtered = filter === 'all'
    ? notifs
    : filter === 'unread'
    ? notifs.filter(n => !n.read)
    : notifs.filter(n => n.type === filter)

  return (
    <div className="page">
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.2rem' }}>
        <div>
          <h2 style={{ fontFamily:'Fraunces,serif', fontSize:'1.4rem', color:'var(--dark)', marginBottom:'.2rem' }}>
            Notifications
          </h2>
          <span style={{ fontSize:'.78rem', color:'var(--muted)' }}>
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
          </span>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead}
            style={{ background:'none', border:'none', cursor:'pointer', fontSize:'.78rem', fontWeight:700,
              color:'var(--sage)', textDecoration:'underline', fontFamily:'inherit' }}>
            Mark all as read
          </button>
        )}
      </div>

      {/* Filter Pills */}
      <div style={{ display:'flex', gap:'.5rem', flexWrap:'wrap', marginBottom:'1.2rem' }}>
        {['all','unread','appointment','message','plan','system'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{ padding:'.32rem .85rem', borderRadius:99, border:'1.5px solid', fontFamily:'inherit',
              fontSize:'.75rem', fontWeight:700, cursor:'pointer', transition:'all .2s',
              background: filter === f ? 'var(--dark)' : 'transparent',
              borderColor: filter === f ? 'var(--dark)' : 'var(--bd)',
              color: filter === f ? '#fff' : 'var(--muted)' }}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
            {f === 'unread' && unreadCount > 0 && (
              <span style={{ marginLeft:'.35rem', background:'var(--terra)', color:'#fff',
                borderRadius:99, padding:'.05rem .35rem', fontSize:'.6rem' }}>
                {unreadCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Notification List */}
      <div className="card">
        <div className="card-body" style={{ padding:0 }}>
          {filtered.length === 0 ? (
            <div style={{ textAlign:'center', padding:'3rem', color:'var(--muted)' }}>
              <div style={{ fontSize:'2.5rem', marginBottom:'1rem' }}>🔔</div>
              <p style={{ fontSize:'.88rem' }}>No notifications here</p>
            </div>
          ) : (
            filtered.map((n, i) => {
              const meta = TYPE_META[n.type] || TYPE_META.system
              return (
                <div key={n.id}
                  onClick={() => markRead(n.id)}
                  style={{
                    display:'flex', alignItems:'flex-start', gap:'.9rem',
                    padding:'1rem 1.3rem',
                    borderBottom: i < filtered.length - 1 ? '1px solid var(--bd)' : 'none',
                    background: n.read ? 'transparent' : `${meta.color}`,
                    cursor:'pointer', transition:'background .2s',
                    position:'relative'
                  }}>
                  {/* Unread dot */}
                  {!n.read && (
                    <div style={{ position:'absolute', left:'.5rem', top:'50%', transform:'translateY(-50%)',
                      width:6, height:6, borderRadius:'50%', background:'var(--terra)' }} />
                  )}

                  {/* Icon */}
                  <div style={{ width:40, height:40, borderRadius:10, background: meta.color,
                    display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1rem',
                    flexShrink:0, border:`1px solid ${meta.accent}22` }}>
                    {meta.icon}
                  </div>

                  {/* Content */}
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:'.5rem', marginBottom:'.2rem' }}>
                      <strong style={{ fontSize:'.83rem', color:'var(--dark)', fontWeight:700 }}>{n.title}</strong>
                      <span style={{ fontSize:'.68rem', color:'var(--muted)', flexShrink:0 }}>{n.time}</span>
                    </div>
                    <p style={{ fontSize:'.78rem', color:'var(--muted)', lineHeight:1.5 }}>{n.body}</p>
                  </div>

                  {/* Remove */}
                  <button onClick={e => { e.stopPropagation(); remove(n.id) }}
                    style={{ background:'none', border:'none', cursor:'pointer', fontSize:'.7rem',
                      color:'var(--muted)', opacity:.5, flexShrink:0, padding:'.2rem',
                      transition:'opacity .2s', lineHeight:1 }}
                    onMouseEnter={e => e.target.style.opacity = 1}
                    onMouseLeave={e => e.target.style.opacity = .5}>
                    ✕
                  </button>
                </div>
              )
            })
          )}
        </div>
      </div>

      {filtered.length > 0 && (
        <p style={{ textAlign:'center', fontSize:'.72rem', color:'var(--muted)', marginTop:'1rem' }}>
          Click a notification to mark it as read · Dismiss with ✕
        </p>
      )}
    </div>
  )
}
