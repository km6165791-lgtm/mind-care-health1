import { useState, useEffect } from 'react'
import { patientBridge } from '@utils/apiConfig'
import LoadingSpinner from '@components/shared/LoadingSpinner'
import { useApp } from '@context/AppContext'

const SPECIALIZATIONS = ['All', 'Clinical Psychology', 'Psychiatry', 'CBT Therapy', 'Counseling', 'Trauma Therapy']

export default function DoctorsList({ onBook, onViewProfile }) {
  const [doctors, setDoctors]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [filter, setFilter]     = useState('All')
  const [search, setSearch]     = useState('')
  const { showToast }           = useApp()

  useEffect(() => {
    patientBridge.getDoctors()
      .then(r => setDoctors(r.doctors || []))
      .catch(() => showToast('Failed to load doctors', 'error'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = doctors.filter(d => {
    const matchSpec   = filter === 'All' || d.spec?.includes(filter)
    const matchSearch = !search || d.name.toLowerCase().includes(search.toLowerCase())
    return matchSpec && matchSearch
  })

  return (
    <div className="page">
      {/* Search + Filter */}
      <div className="card" style={{ marginBottom:'1.1rem' }}>
        <div className="card-body" style={{ paddingTop:'.85rem' }}>
          <div style={{ display:'flex', gap:'.8rem', marginBottom:'.85rem' }}>
            <div className="c-input" style={{ flex:1, padding:'.45rem .5rem .45rem 1rem' }}>
              <span>🔍</span>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search doctors by name..." />
            </div>
          </div>
          <div style={{ display:'flex', gap:'.5rem', flexWrap:'wrap' }}>
            {SPECIALIZATIONS.map(s => (
              <button key={s} onClick={() => setFilter(s)}
                className={filter===s ? 'btn btn-sage' : 'btn btn-ghost'}
                style={{ fontSize:'.75rem', padding:'.35rem .85rem' }}>
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results */}
      {loading ? <LoadingSpinner text="Loading doctors..." /> : (
        <>
          <div style={{ fontSize:'.8rem', color:'var(--muted)', marginBottom:'.85rem' }}>
            {filtered.length} doctor{filtered.length !== 1 ? 's' : ''} found
          </div>
          <div className="doc-grid">
            {filtered.map(doc => (
              <div key={doc.id} className="dc">
                <div className="dc-top">
                  <div className="dc-ava" style={{ background:`linear-gradient(135deg,${doc.grad||'#b7dfbb,#4a7c59'})` }}>{doc.emoji}</div>
                  <h4>{doc.name}</h4>
                  <div className="dc-sp">{doc.spec}</div>
                  <div className="dc-st"><span style={{ color:'#f59e0b' }}>{doc.stars}</span> {doc.rating} · {doc.reviews} reviews</div>
                  <div className="dc-tags">{(doc.tags||[]).map(t => <span key={t} className="dc-tag">{t}</span>)}</div>
                </div>
                <div className="dc-bot" style={{ display:'flex', gap:'.5rem', flexDirection:'column' }}>
                  <button className="dc-book" onClick={() => onBook && onBook(doc.id || doc._id)}>
                    Book Session
                  </button>
                  <button className="dc-book" style={{ borderColor:'var(--sky)', color:'var(--sky)' }}
                    onClick={() => onViewProfile && onViewProfile(doc.id || doc._id)}>
                    View Profile
                  </button>
                </div>
              </div>
            ))}
          </div>
          {filtered.length === 0 && (
            <div style={{ textAlign:'center', padding:'3rem', color:'var(--muted)' }}>
              <div style={{ fontSize:'2rem', marginBottom:'1rem' }}>🔍</div>
              <p>No doctors found matching your search.</p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
