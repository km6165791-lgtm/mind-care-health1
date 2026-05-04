import { useState, useEffect } from 'react'
import { patientBridge } from '@utils/apiConfig'

// ─── Constants & Helpers ─────────────────────────────────────────────────────

const WEEK_KEY = () => {
  const now = new Date()
  const startOfYear = new Date(now.getFullYear(), 0, 1)
  const weekNo = Math.ceil(((now - startOfYear) / 86400000 + startOfYear.getDay() + 1) / 7)
  return `${now.getFullYear()}-W${weekNo}`
}

const MOCK_RISK_HISTORY = [
  { week: 'الأسبوع 1', score: 62 },
  { week: 'الأسبوع 2', score: 55 },
  { week: 'الأسبوع 3', score: 70 },
  { week: 'الأسبوع 4', score: 48 },
  { week: 'الأسبوع 5', score: 58 },
  { week: 'الأسبوع 6', score: 45 },
  { week: 'الأسبوع 7', score: 52 },
]

const PHQ9_QUESTIONS = [
  'قلة الاهتمام أو المتعة في الأنشطة اليومية',
  'الشعور بالإحباط أو الاكتئاب أو اليأس',
  'صعوبة في النوم أو كثرة النوم',
  'الشعور بالتعب أو نقص الطاقة',
  'ضعف الشهية أو الإفراط في الأكل',
  'الشعور بالفشل أو النظرة السلبية لنفسك',
  'صعوبة في التركيز مثل القراءة أو مشاهدة التلفاز',
  'بطء الحركة أو الكلام بشكل ملحوظ — أو العكس: الإفراط في الحركة والقلق',
  'أفكار عن إيذاء النفس أو أنك أفضل حالاً ميتاً',
]

const GAD7_QUESTIONS = [
  'الشعور بالعصبية أو التوتر أو الاضطراب',
  'عدم القدرة على التوقف عن القلق أو التحكم فيه',
  'القلق الزائد على أشياء مختلفة',
  'صعوبة في الاسترخاء',
  'الشعور بعدم الراحة لدرجة يصعب معها الجلوس بهدوء',
  'الانزعاج أو الاستفزاز بسهولة',
  'الخوف وكأن شيئاً سيئاً سيحدث',
]

const FREQ_LABELS = [
  { value: 0, label: 'أبداً',              emoji: '😌' },
  { value: 1, label: 'عدة أيام',           emoji: '😕' },
  { value: 2, label: 'أكثر من نصف الأيام', emoji: '😟' },
  { value: 3, label: 'كل يوم تقريباً',    emoji: '😔' },
]

function getSeverity(score, type) {
  if (type === 'phq9') {
    if (score <= 4)  return { label: 'طبيعي',        color: '#4a7c59', bg: 'rgba(74,124,89,.1)',  level: 1 }
    if (score <= 9)  return { label: 'خفيف',         color: '#c9973a', bg: 'rgba(201,151,58,.1)', level: 2 }
    if (score <= 14) return { label: 'متوسط',        color: '#e07b45', bg: 'rgba(224,123,69,.1)', level: 3 }
    if (score <= 19) return { label: 'متوسط - شديد', color: '#c4634a', bg: 'rgba(196,99,74,.1)',  level: 4 }
    return             { label: 'شديد',         color: '#a83228', bg: 'rgba(168,50,40,.1)',  level: 5 }
  } else {
    if (score <= 4)  return { label: 'طبيعي',        color: '#4a7c59', bg: 'rgba(74,124,89,.1)',  level: 1 }
    if (score <= 9)  return { label: 'خفيف',         color: '#c9973a', bg: 'rgba(201,151,58,.1)', level: 2 }
    if (score <= 14) return { label: 'متوسط',        color: '#e07b45', bg: 'rgba(224,123,69,.1)', level: 3 }
    return             { label: 'شديد',         color: '#a83228', bg: 'rgba(168,50,40,.1)',  level: 4 }
  }
}

function getStatusLabel(level) {
  const map = {
    1: { text: 'جيدة / مستقرة',          note: 'حالتك النفسية مستقرة. استمر في عاداتك الصحية.',                     icon: '🌿' },
    2: { text: 'خفيفة / تحتاج انتباهاً', note: 'أعراض خفيفة. تواصل مع طبيبك إذا استمرت.',                           icon: '🌤' },
    3: { text: 'متوسطة / تحتاج رعاية',   note: 'تحتاج إلى متابعة طبية. ناقش هذه النتائج مع مختصك.',                icon: '🌧' },
    4: { text: 'مقلقة / تحتاج تدخلاً',   note: 'الأعراض تستدعي الاهتمام. تواصل مع طبيبك في أقرب وقت.',             icon: '⚠️' },
    5: { text: 'حرجة / تدخل عاجل',       note: 'أعراض شديدة. يُوصى بالتواصل الفوري مع مختص.',                      icon: '🆘' },
  }
  return map[level] || map[1]
}

function getPersonalizedTips(phqLevel, gadLevel) {
  const tips = []
  const maxLevel = Math.max(phqLevel || 1, gadLevel || 1)
  if (maxLevel >= 2) tips.push({ icon: '🌙', title: 'النوم المنتظم', desc: 'حاول النوم من 7 إلى 8 ساعات يومياً. تجنب الشاشات قبل النوم بساعة.' })
  else tips.push({ icon: '🌙', title: 'الحفاظ على نمط نوم صحي', desc: 'استمر في نمط نوم منتظم من 7 إلى 9 ساعات يومياً.' })
  tips.push({ icon: '🚶', title: 'المشي اليومي', desc: 'مشي 30 دقيقة على الأقل يومياً يُحسّن المزاج ويُقلل التوتر بشكل ملحوظ.' })
  if (gadLevel >= 2) tips.push({ icon: '🧘', title: 'تمارين التنفس', desc: 'تقنية 4-7-8: استنشق 4 ثوانٍ، احبس 7، أخرج 8. كررها 4 مرات عند القلق.' })
  if (phqLevel >= 2) tips.push({ icon: '👥', title: 'التواصل الاجتماعي', desc: 'تحدث مع شخص تثق به على الأقل مرة واحدة في الأسبوع.' })
  tips.push({ icon: '🥗', title: 'التغذية المتوازنة', desc: 'تناول 3 وجبات منتظمة. تجنب الكافيين الزائد وخاصة في المساء.' })
  if (maxLevel >= 3) tips.push({ icon: '👨‍⚕️', title: 'استشارة المختص', desc: 'لا تؤجل التواصل مع طبيبك. المتابعة المنتظمة تُسرّع التحسن.' })
  return tips.slice(0, 4)
}

// ─── Risk Chart ───────────────────────────────────────────────────────────────
function RiskChart({ data }) {
  const max = 100, chartW = 320, chartH = 140
  const padL = 36, padR = 12, padT = 12, padB = 32

  const points = data.map((d, i) => ({
    x: padL + (i / (data.length - 1)) * (chartW - padL - padR),
    y: padT + (1 - d.score / max) * (chartH - padT - padB),
    ...d
  }))

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
  const areaD = `${pathD} L ${points[points.length - 1].x} ${chartH - padB} L ${points[0].x} ${chartH - padB} Z`
  const getColor = (s) => s <= 30 ? '#4a7c59' : s <= 60 ? '#c9973a' : '#a83228'
  const lineColor = getColor(data[data.length - 1]?.score || 0)

  return (
    <div style={{ direction: 'rtl' }}>
      <svg viewBox={`0 0 ${chartW} ${chartH}`} style={{ width: '100%', maxWidth: chartW, display: 'block', overflow: 'visible' }}>
        {[0, 25, 50, 75, 100].map(v => {
          const y = padT + (1 - v / max) * (chartH - padT - padB)
          return (
            <g key={v}>
              <line x1={padL} y1={y} x2={chartW - padR} y2={y} stroke="var(--bd)" strokeWidth={0.5} strokeDasharray={v === 0 ? '0' : '3,3'} />
              <text x={padL - 4} y={y + 4} textAnchor="end" fontSize={8} fill="var(--muted)" fontFamily="Plus Jakarta Sans, sans-serif">{v}</text>
            </g>
          )
        })}
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={lineColor} stopOpacity="0.2" />
            <stop offset="100%" stopColor={lineColor} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path d={areaD} fill="url(#areaGrad)" />
        <path d={pathD} fill="none" stroke={lineColor} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={4} fill="#fff" stroke={getColor(p.score)} strokeWidth={2} />
            <text x={p.x} y={chartH - padB + 14} textAnchor="middle" fontSize={7} fill="var(--muted)" fontFamily="Plus Jakarta Sans, sans-serif">
              {p.week.replace('الأسبوع ', 'أ')}
            </text>
            <title>{p.week}: {p.score}</title>
          </g>
        ))}
      </svg>
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '.5rem', flexWrap: 'wrap' }}>
        {[['#4a7c59', 'منخفض (0-30)'], ['#c9973a', 'متوسط (31-60)'], ['#a83228', 'مرتفع (61-100)']].map(([color, label]) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '.3rem' }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: color }} />
            <span style={{ fontSize: '.65rem', color: 'var(--muted)' }}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Gauge Chart ─────────────────────────────────────────────────────────────
function GaugeChart({ score, maxScore, type }) {
  const pct = score / maxScore
  const sev = getSeverity(score, type)
  const angle = -140 + pct * 280
  const r = 70, cx = 100, cy = 100

  const arc = (startDeg, endDeg) => {
    const toRad = d => (d - 90) * Math.PI / 180
    const x1 = cx + r * Math.cos(toRad(startDeg)), y1 = cy + r * Math.sin(toRad(startDeg))
    const x2 = cx + r * Math.cos(toRad(endDeg)),   y2 = cy + r * Math.sin(toRad(endDeg))
    const large = (endDeg - startDeg) > 180 ? 1 : 0
    return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`
  }

  const segments = type === 'phq9'
    ? [{ from:-140,to:-84,color:'#4a7c59'},{from:-84,to:-28,color:'#c9973a'},{from:-28,to:28,color:'#e07b45'},{from:28,to:84,color:'#c4634a'},{from:84,to:140,color:'#a83228'}]
    : [{ from:-140,to:-70,color:'#4a7c59'},{from:-70,to:0,color:'#c9973a'},{from:0,to:70,color:'#e07b45'},{from:70,to:140,color:'#a83228'}]

  return (
    <svg viewBox="0 0 200 160" style={{ width: '100%', maxWidth: 200, display: 'block', margin: '0 auto' }}>
      <path d={arc(-140, 140)} fill="none" stroke="#f0ebe0" strokeWidth={14} strokeLinecap="round" />
      {segments.map((s, i) => <path key={i} d={arc(s.from, s.to)} fill="none" stroke={s.color} strokeWidth={14} strokeLinecap="round" opacity={0.25} />)}
      <path d={arc(-140, -140 + pct * 280)} fill="none" stroke={sev.color} strokeWidth={14} strokeLinecap="round" />
      <line x1={cx} y1={cy}
        x2={cx + (r - 8) * Math.cos((angle - 90) * Math.PI / 180)}
        y2={cy + (r - 8) * Math.sin((angle - 90) * Math.PI / 180)}
        stroke={sev.color} strokeWidth={3} strokeLinecap="round"
        style={{ transition: 'all 1.2s cubic-bezier(.34,1.56,.64,1)' }}
      />
      <circle cx={cx} cy={cy} r={5} fill={sev.color} />
      <text x={cx} y={cy+28} textAnchor="middle" fontSize={26} fontWeight={700} fontFamily="Fraunces, serif" fill={sev.color}>{score}</text>
      <text x={cx} y={cy+42} textAnchor="middle" fontSize={9} fill="#8a8a7e" fontFamily="Plus Jakarta Sans, sans-serif">من {maxScore}</text>
      <text x={cx} y={cy+55} textAnchor="middle" fontSize={10} fontWeight={700} fill={sev.color} fontFamily="Plus Jakarta Sans, sans-serif">{sev.label}</text>
    </svg>
  )
}

// ─── Emergency Mode ───────────────────────────────────────────────────────────
function EmergencyMode({ onClose }) {
  return (
    <div style={{
      position:'fixed',inset:0,zIndex:9999,
      background:'linear-gradient(135deg,#7b1a14,#a83228 50%,#c4634a)',
      display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',
      padding:'2rem',animation:'fadeUp .3s ease',
    }}>
      <div style={{ maxWidth:460,width:'100%',textAlign:'center' }}>
        <div style={{ fontSize:'4rem',marginBottom:'1rem',animation:'pulse 2s infinite' }}>🆘</div>
        <h2 style={{ fontFamily:'Fraunces,serif',color:'#fff',fontSize:'1.8rem',marginBottom:'.5rem' }}>أنت لست وحدك</h2>
        <p style={{ color:'rgba(255,255,255,.75)',marginBottom:'2rem',lineHeight:1.65,fontSize:'.9rem' }}>
          لاحظنا أنك قد تمر بأفكار صعبة. المساعدة متاحة الآن على مدار الساعة.
        </p>
        <div style={{ display:'flex',flexDirection:'column',gap:'.75rem',marginBottom:'2rem' }}>
          {[
            { label:'خط نجدة الصحة النفسية – مصر',number:'08008880700',icon:'📞' },
            { label:'Befrienders Worldwide',number:'+20-762-1602',icon:'🌍' },
            { label:'خدمات الطوارئ',number:'123',icon:'🚨' },
          ].map(c => (
            <a key={c.number} href={`tel:${c.number}`} style={{
              display:'flex',alignItems:'center',gap:'1rem',
              background:'rgba(255,255,255,.15)',borderRadius:14,padding:'1rem 1.3rem',
              color:'#fff',textDecoration:'none',backdropFilter:'blur(10px)',
              border:'1px solid rgba(255,255,255,.2)',
            }}>
              <span style={{ fontSize:'1.4rem' }}>{c.icon}</span>
              <div style={{ flex:1,textAlign:'right' }}>
                <div style={{ fontWeight:700,fontSize:'.88rem' }}>{c.label}</div>
                <div style={{ fontSize:'1.1rem',fontWeight:700 }}>{c.number}</div>
              </div>
            </a>
          ))}
        </div>
        <button onClick={onClose} style={{
          background:'rgba(255,255,255,.2)',border:'1px solid rgba(255,255,255,.3)',
          color:'#fff',borderRadius:99,padding:'.7rem 2rem',fontSize:'.82rem',
          fontWeight:700,cursor:'pointer',
        }}>أنا بخير — تابع إلى النتائج</button>
      </div>
      <style>{`@keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.1)}}`}</style>
    </div>
  )
}

// ─── Results View ─────────────────────────────────────────────────────────────
function ResultsView({ answers, extraData, type, questions, onBack, onDashboard }) {
  const score = answers.reduce((s, v) => s + v, 0)
  const maxScore = type === 'phq9' ? 27 : 21
  const sev = getSeverity(score, type)
  const suicidal = type === 'phq9' && answers[8] > 0
  const [showEmergency, setShowEmergency] = useState(false)
  const themeColor = type === 'phq9' ? '#c9973a' : '#4a8fb5'
  const typeLabel  = type === 'phq9' ? 'PHQ-9 · مقياس المزاج والطاقة' : 'GAD-7 · مقياس الاطمئنان الذهني'
  const statusInfo = getStatusLabel(sev.level)

  useEffect(() => { if (suicidal) setTimeout(() => setShowEmergency(true), 600) }, [suicidal])
  if (showEmergency) return <EmergencyMode onClose={() => setShowEmergency(false)} />

  return (
    <div className="page" style={{ maxWidth:600,margin:'0 auto',direction:'rtl' }}>
      {/* Header */}
      <div style={{
        background:`linear-gradient(135deg,${themeColor}22,${themeColor}08)`,
        border:`1px solid ${themeColor}30`,borderRadius:20,padding:'1.6rem',
        marginBottom:'1.1rem',textAlign:'center',
      }}>
        <div style={{ fontSize:'2.5rem',marginBottom:'.5rem' }}>{statusInfo.icon}</div>
        <h2 style={{ fontFamily:'Fraunces,serif',color:'var(--dark)',fontSize:'1.4rem',marginBottom:'.3rem' }}>اكتمل الاستبيان</h2>
        <p style={{ color:'var(--muted)',fontSize:'.78rem' }}>
          {typeLabel} · {new Date().toLocaleDateString('ar-EG',{day:'numeric',month:'long',year:'numeric'})}
        </p>
      </div>

      {/* Gauge */}
      <div className="card" style={{ marginBottom:'1rem' }}>
        <div className="card-body" style={{ textAlign:'center',padding:'1.5rem' }}>
          <GaugeChart score={score} maxScore={maxScore} type={type} />
          <div style={{
            display:'inline-block',background:sev.bg,color:sev.color,
            borderRadius:99,padding:'.4rem 1.2rem',fontSize:'.82rem',fontWeight:700,marginTop:'.8rem',
          }}>
            {sev.label} — الدرجة {score}/{maxScore}
          </div>
          <div style={{ background:'var(--cream)',borderRadius:14,padding:'1rem 1.2rem',marginTop:'1rem',textAlign:'right' }}>
            <strong style={{ fontSize:'.83rem',color:'var(--dark)',display:'block',marginBottom:'.3rem' }}>
              الحالة: {statusInfo.text}
            </strong>
            <p style={{ fontSize:'.78rem',color:'var(--muted)',lineHeight:1.6,margin:0 }}>{statusInfo.note}</p>
          </div>
        </div>
      </div>

      {/* Extra Data Summary */}
      {extraData && (
        <div className="card" style={{ marginBottom:'1rem' }}>
          <div className="card-hd"><span className="card-title">ملخص البيانات الإضافية</span></div>
          <div className="card-body" style={{ padding:'.8rem 1.2rem' }}>
            <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:'.6rem' }}>
              {[
                extraData.sleepHours    && { label:'ساعات النوم',   value:`${extraData.sleepHours} ساعة` },
                extraData.sleepQuality  && { label:'جودة النوم',    value: extraData.sleepQuality },
                extraData.stressLevel   && { label:'مستوى التوتر',  value:`${extraData.stressLevel}/10` },
                extraData.physicalActivity && { label:'النشاط البدني', value: extraData.physicalActivity },
              ].filter(Boolean).map((item, i) => (
                <div key={i} style={{ background:'var(--cream)',borderRadius:12,padding:'.7rem .9rem' }}>
                  <div style={{ fontSize:'.65rem',color:'var(--muted)',marginBottom:'.2rem' }}>{item.label}</div>
                  <div style={{ fontSize:'.9rem',fontWeight:700,color:'var(--dark)' }}>{item.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Answer Breakdown */}
      <div className="card" style={{ marginBottom:'1rem' }}>
        <div className="card-hd"><span className="card-title">إجاباتك</span></div>
        <div className="card-body" style={{ padding:'0.8rem 1.2rem' }}>
          {questions.map((q, i) => (
            <div key={i} style={{
              display:'flex',alignItems:'center',gap:'.75rem',
              padding:'.6rem 0',borderBottom:i<questions.length-1?'1px solid var(--bd)':'none',
            }}>
              <span style={{ fontSize:'.75rem' }}>{FREQ_LABELS[answers[i]]?.emoji}</span>
              <p style={{ fontSize:'.75rem',color:'var(--text)',flex:1,lineHeight:1.4,margin:0 }}>{q}</p>
              <div style={{
                width:28,height:28,borderRadius:8,flexShrink:0,
                background:answers[i]===0?'rgba(74,124,89,.1)':answers[i]===1?'rgba(201,151,58,.1)':answers[i]===2?'rgba(224,123,69,.1)':'rgba(196,99,74,.1)',
                color:answers[i]===0?'#4a7c59':answers[i]===1?'#c9973a':answers[i]===2?'#e07b45':'#c4634a',
                display:'flex',alignItems:'center',justifyContent:'center',
                fontFamily:'Fraunces,serif',fontWeight:700,fontSize:'.9rem',
              }}>{answers[i]}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display:'flex',gap:'.75rem' }}>
        <button onClick={onBack} className="btn btn-ghost" style={{ flex:1 }}>← استبيان آخر</button>
        <button onClick={onDashboard} className="btn btn-sage" style={{ flex:1 }}>الرئيسية →</button>
      </div>
    </div>
  )
}

// ─── Comprehensive Questionnaire ──────────────────────────────────────────────
function ComprehensiveQuestionnaire({ onComplete, onBack }) {
  const [step, setStep] = useState(0)
  const [data, setData] = useState({
    sleepHours: 7, sleepQuality: '', nightWaking: '',
    stressLevel: 5, anxietyWithoutReason: '', physicalSymptoms: '',
    chronicDiseases: '', physicalActivity: '', mealRegularity: '', taskCompletion: '',
  })

  const update = (key, val) => setData(d => ({ ...d, [key]: val }))

  const RadioGroup = ({ options, value, onChange, label }) => (
    <div style={{ marginBottom:'1rem' }}>
      <div style={{ fontSize:'.78rem',fontWeight:700,color:'var(--dark)',marginBottom:'.5rem' }}>{label}</div>
      <div style={{ display:'flex',flexWrap:'wrap',gap:'.4rem' }}>
        {options.map(opt => (
          <button key={opt} onClick={() => onChange(opt)} style={{
            padding:'.35rem .8rem',borderRadius:99,fontSize:'.73rem',fontWeight:600,
            border:`1.5px solid ${value===opt?'var(--sage)':'var(--bd)'}`,
            background:value===opt?'var(--sage-p)':'var(--cream)',
            color:value===opt?'var(--sage)':'var(--text)',
            cursor:'pointer',transition:'all .2s',
          }}>{opt}</button>
        ))}
      </div>
    </div>
  )

  const steps = [
    {
      title: 'النوم 🌙', subtitle: 'كيف كان نومك هذا الأسبوع؟',
      content: (
        <div>
          <div style={{ marginBottom:'1rem' }}>
            <div style={{ fontSize:'.78rem',fontWeight:700,color:'var(--dark)',marginBottom:'.5rem' }}>ساعات النوم اليومية (تقريباً)</div>
            <div style={{ display:'flex',alignItems:'center',gap:'.8rem' }}>
              <input type="range" min={3} max={12} step={0.5} value={data.sleepHours}
                onChange={e => update('sleepHours', e.target.value)}
                style={{ flex:1,accentColor:'var(--sage)' }} />
              <div style={{ minWidth:52,textAlign:'center',background:'var(--sage-p)',borderRadius:10,padding:'.3rem .6rem',fontWeight:700,fontSize:'.9rem',color:'var(--sage)' }}>
                {data.sleepHours} س
              </div>
            </div>
          </div>
          <RadioGroup label="جودة النوم" options={['ممتازة','جيدة','متوسطة','سيئة','سيئة جداً']} value={data.sleepQuality} onChange={v=>update('sleepQuality',v)} />
          <RadioGroup label="الاستيقاظ الليلي" options={['أبداً','نادراً','أحياناً','غالباً','كل ليلة']} value={data.nightWaking} onChange={v=>update('nightWaking',v)} />
        </div>
      )
    },
    {
      title: 'التوتر والقلق 🧠', subtitle: 'قيّم مستوى توترك هذا الأسبوع',
      content: (
        <div>
          <div style={{ marginBottom:'1.2rem' }}>
            <div style={{ fontSize:'.78rem',fontWeight:700,color:'var(--dark)',marginBottom:'.5rem' }}>
              مستوى التوتر العام (1 = هادئ جداً، 10 = توتر شديد)
            </div>
            <div style={{ display:'flex',alignItems:'center',gap:'.8rem' }}>
              <input type="range" min={1} max={10} step={1} value={data.stressLevel}
                onChange={e => update('stressLevel', Number(e.target.value))}
                style={{ flex:1,accentColor:'#e07b45' }} />
              <div style={{
                minWidth:40,textAlign:'center',background:'rgba(224,123,69,.12)',borderRadius:10,padding:'.3rem .6rem',fontWeight:700,fontSize:'.9rem',
                color:data.stressLevel>=7?'#a83228':data.stressLevel>=4?'#e07b45':'#4a7c59',
              }}>{data.stressLevel}</div>
            </div>
            <div style={{ display:'flex',justifyContent:'space-between',marginTop:'.2rem' }}>
              <span style={{ fontSize:'.65rem',color:'var(--muted)' }}>هادئ</span>
              <span style={{ fontSize:'.65rem',color:'var(--muted)' }}>توتر شديد</span>
            </div>
          </div>
          <RadioGroup label="هل تشعر بقلق بدون سبب واضح؟" options={['أبداً','نادراً','أحياناً','كثيراً','دائماً']} value={data.anxietyWithoutReason} onChange={v=>update('anxietyWithoutReason',v)} />
          <RadioGroup label="الأعراض الجسدية للتوتر (صداع، ضيق في الصدر، تعرق)" options={['أبداً','بشكل محدود','أحياناً','بشكل متكرر','بشدة']} value={data.physicalSymptoms} onChange={v=>update('physicalSymptoms',v)} />
        </div>
      )
    },
    {
      title: 'الصحة الجسدية 💪', subtitle: 'معلومات عن صحتك الجسدية',
      content: (
        <div>
          <RadioGroup label="هل تعاني من أمراض مزمنة (سكري، ضغط، غيره)؟" options={['لا','نعم – تحت السيطرة','نعم – تحتاج متابعة']} value={data.chronicDiseases} onChange={v=>update('chronicDiseases',v)} />
          <RadioGroup label="مستوى النشاط البدني الأسبوعي" options={['لا يوجد','خفيف (أقل من 30 دقيقة)','متوسط (30-60 دقيقة)','عالٍ (أكثر من ساعة)']} value={data.physicalActivity} onChange={v=>update('physicalActivity',v)} />
        </div>
      )
    },
    {
      title: 'الأكل والإنجاز 🍽', subtitle: 'كيف كانت عاداتك اليومية؟',
      content: (
        <div>
          <RadioGroup label="انتظام الوجبات" options={['منتظم جداً','في الغالب منتظم','غير منتظم','أتخطى وجبات كثيراً']} value={data.mealRegularity} onChange={v=>update('mealRegularity',v)} />
          <RadioGroup label="قدرتك على إنجاز مهامك اليومية" options={['ممتازة','جيدة','صعبة أحياناً','صعبة دائماً','لا أستطيع تقريباً']} value={data.taskCompletion} onChange={v=>update('taskCompletion',v)} />
        </div>
      )
    },
  ]

  const current = steps[step]
  const isLast  = step === steps.length - 1

  return (
    <div style={{ maxWidth:560,margin:'0 auto',direction:'rtl' }}>
      <div style={{ marginBottom:'1.5rem' }}>
        <div style={{ display:'flex',justifyContent:'space-between',marginBottom:'.5rem' }}>
          <span style={{ fontSize:'.72rem',fontWeight:700,color:'var(--sage)' }}>تفاصيل الحالة</span>
          <span style={{ fontSize:'.72rem',color:'var(--muted)' }}>{step+1} / {steps.length}</span>
        </div>
        <div style={{ height:6,background:'var(--bd)',borderRadius:99,overflow:'hidden' }}>
          <div style={{ height:'100%',width:`${((step+1)/steps.length)*100}%`,background:'linear-gradient(90deg,var(--sage),#6aad78)',borderRadius:99,transition:'width .4s' }} />
        </div>
      </div>

      <div style={{ background:'var(--white)',border:'1px solid var(--bd)',borderRadius:20,padding:'1.8rem',boxShadow:'var(--sh-m)' }}>
        <h3 style={{ fontFamily:'Fraunces,serif',fontSize:'1.2rem',color:'var(--dark)',marginBottom:'.25rem' }}>{current.title}</h3>
        <p style={{ fontSize:'.78rem',color:'var(--muted)',marginBottom:'1.4rem' }}>{current.subtitle}</p>
        {current.content}
      </div>

      <div style={{ display:'flex',gap:'.75rem',marginTop:'1.2rem' }}>
        <button onClick={() => step===0?onBack():setStep(s=>s-1)} className="btn btn-ghost" style={{ minWidth:90 }}>
          ← {step===0?'رجوع':'السابق'}
        </button>
        <button onClick={() => isLast?onComplete(data):setStep(s=>s+1)} style={{
          flex:1,background:'var(--sage)',color:'#fff',border:'none',
          borderRadius:99,padding:'.75rem',fontSize:'.88rem',fontWeight:700,cursor:'pointer',
        }}>
          {isLast ? '✓ إنهاء وعرض النتيجة' : 'التالي →'}
        </button>
      </div>
    </div>
  )
}

// ─── Question Slider ──────────────────────────────────────────────────────────
function QuestionSlider({ question, index, total, value, onChange, type }) {
  const themeColor = type === 'phq9' ? '#c9973a' : '#4a8fb5'
  const isWarning  = type === 'phq9' && index === 8

  return (
    <div style={{ animation:'slideIn .3s cubic-bezier(.34,1.2,.64,1)',direction:'rtl' }}>
      {isWarning && (
        <div style={{ background:'rgba(196,99,74,.08)',border:'1px solid rgba(196,99,74,.2)',borderRadius:12,padding:'.8rem 1rem',marginBottom:'1rem',fontSize:'.75rem',color:'#c4634a',lineHeight:1.55 }}>
          💙 هذا سؤال حساس. إجابتك خاصة وتساعدنا في تقديم دعم أفضل لك.
        </div>
      )}
      <div style={{ background:'var(--white)',border:'1px solid var(--bd)',borderRadius:20,padding:'2rem 1.8rem',boxShadow:'var(--sh-m)' }}>
        <div style={{ fontSize:'.68rem',fontWeight:700,letterSpacing:'.1em',textTransform:'uppercase',color:themeColor,marginBottom:'1rem' }}>
          خلال الأسبوعين الماضيين...
        </div>
        <p style={{ fontFamily:'Fraunces,serif',fontSize:'1.1rem',color:'var(--dark)',lineHeight:1.55,marginBottom:'2rem' }}>{question}</p>
        <div style={{ display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:'.6rem',marginBottom:'1.5rem' }}>
          {FREQ_LABELS.map(opt => (
            <button key={opt.value} onClick={() => onChange(opt.value)} style={{
              display:'flex',alignItems:'center',gap:'.7rem',
              padding:'.8rem 1rem',borderRadius:14,border:'2px solid',
              borderColor:value===opt.value?themeColor:'var(--bd)',
              background:value===opt.value?`${themeColor}14`:'var(--cream)',
              cursor:'pointer',transition:'all .2s',
              transform:value===opt.value?'scale(1.02)':'scale(1)',
            }}>
              <span style={{ fontSize:'1.3rem' }}>{opt.emoji}</span>
              <div style={{ textAlign:'right',flex:1 }}>
                <div style={{ fontSize:'.78rem',fontWeight:700,color:value===opt.value?themeColor:'var(--dark)' }}>{opt.label}</div>
                <div style={{ fontSize:'.65rem',color:'var(--muted)' }}>درجة: {opt.value}</div>
              </div>
              {value===opt.value && <div style={{ marginRight:'auto',width:18,height:18,borderRadius:'50%',background:themeColor,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'.65rem',color:'#fff' }}>✓</div>}
            </button>
          ))}
        </div>
        <div style={{ padding:'0 .5rem' }}>
          <input type="range" min={0} max={3} step={1} value={value}
            onChange={e => onChange(Number(e.target.value))}
            style={{ width:'100%',accentColor:themeColor,height:4 }} />
          <div style={{ display:'flex',justifyContent:'space-between',marginTop:'.3rem' }}>
            <span style={{ fontSize:'.62rem',color:'var(--muted)' }}>أبداً</span>
            <span style={{ fontSize:'.62rem',color:'var(--muted)' }}>كل يوم تقريباً</span>
          </div>
        </div>
      </div>
      <style>{`@keyframes slideIn{from{opacity:0;transform:translateX(-20px)}to{opacity:1;transform:none}}`}</style>
    </div>
  )
}

// ─── Assessment Flow ──────────────────────────────────────────────────────────
function AssessmentFlow({ type, onComplete, onBack }) {
  const questions = type === 'phq9' ? PHQ9_QUESTIONS : GAD7_QUESTIONS
  const [step, setStep]       = useState(0)
  const [answers, setAnswers] = useState(new Array(questions.length).fill(0))
  const [touched, setTouched] = useState(false)
  const [phase, setPhase]     = useState('quiz')
  const themeColor = type === 'phq9' ? '#c9973a' : '#4a8fb5'
  const themeName  = type === 'phq9' ? 'مقياس المزاج والطاقة' : 'مقياس الاطمئنان الذهني'

  const handleChange = (val) => { setTouched(true); const n=[...answers];n[step]=val;setAnswers(n) }
  const handleNext   = () => {
    if (step < questions.length - 1) { setStep(s=>s+1); setTouched(false) }
    else setPhase('extra')
  }
  const handlePrev = () => { if (step>0){setStep(s=>s-1);setTouched(true)}else onBack() }
  const handleExtraComplete = (extra) => onComplete(answers, extra)

  if (phase === 'extra') return <ComprehensiveQuestionnaire onComplete={handleExtraComplete} onBack={() => setPhase('quiz')} />

  return (
    <div style={{ maxWidth:560,margin:'0 auto',direction:'rtl' }}>
      <div style={{ marginBottom:'1.5rem' }}>
        <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'.6rem' }}>
          <span style={{ fontSize:'.72rem',fontWeight:700,color:themeColor,textTransform:'uppercase',letterSpacing:'.07em' }}>{themeName}</span>
          <span style={{ fontSize:'.72rem',color:'var(--muted)' }}>{step+1} / {questions.length}</span>
        </div>
        <div style={{ height:6,background:'var(--bd)',borderRadius:99,overflow:'hidden' }}>
          <div style={{ height:'100%',width:`${(step/questions.length)*100+(100/questions.length)}%`,background:`linear-gradient(90deg,${themeColor}80,${themeColor})`,borderRadius:99,transition:'width .5s' }} />
        </div>
        <div style={{ display:'flex',gap:4,marginTop:'.5rem',justifyContent:'center' }}>
          {questions.map((_,i) => <div key={i} style={{ width:i===step?16:6,height:6,borderRadius:99,background:i<=step?themeColor:'var(--bd)',transition:'all .3s' }} />)}
        </div>
      </div>

      <QuestionSlider question={questions[step]} index={step} total={questions.length} value={answers[step]} onChange={handleChange} type={type} />

      <div style={{ display:'flex',gap:'.75rem',marginTop:'1.2rem' }}>
        <button onClick={handlePrev} className="btn btn-ghost" style={{ minWidth:90 }}>
          {step===0?'← رجوع':'← السابق'}
        </button>
        <button onClick={handleNext} style={{
          flex:1,background:themeColor,color:'#fff',border:'none',
          borderRadius:99,padding:'.75rem',fontSize:'.88rem',fontWeight:700,cursor:'pointer',
          opacity:touched||answers[step]>0?1:0.7,
        }}>
          {step<questions.length-1?'السؤال التالي →':'التالي: بيانات تفصيلية →'}
        </button>
      </div>
      <div style={{ textAlign:'center',marginTop:'.8rem',fontSize:'.72rem',color:'var(--muted)' }}>
        الدرجة الحالية: <strong style={{ color:themeColor }}>{answers.slice(0,step+1).reduce((s,v)=>s+v,0)}</strong> / {(step+1)*3} حتى الآن
      </div>
    </div>
  )
}

// ─── Dashboard Summary Section ────────────────────────────────────────────────
function MentalCheckInDashboard({ lastAssessment, riskHistory, onStartAssessment }) {
  const surveyDone = lastAssessment?.week === WEEK_KEY()
  const tips = getPersonalizedTips(lastAssessment?.phqLevel, lastAssessment?.gadLevel)
  const statusInfo  = lastAssessment ? getStatusLabel(Math.max(lastAssessment.phqLevel||1, lastAssessment.gadLevel||1)) : getStatusLabel(2)
  const statusColor = lastAssessment ? getSeverity(lastAssessment.phqScore||0,'phq9').color : '#c9973a'

  return (
    <div style={{ direction:'rtl' }}>

      {/* Survey Alert */}
      {!surveyDone && (
        <div style={{
          background:'linear-gradient(135deg,rgba(201,151,58,.12),rgba(201,151,58,.05))',
          border:'1.5px solid rgba(201,151,58,.35)',borderRadius:16,padding:'1rem 1.2rem',
          marginBottom:'1.1rem',display:'flex',alignItems:'center',gap:'.9rem',
          animation:'fadeUp .4s ease',
        }}>
          <div style={{ width:40,height:40,borderRadius:12,background:'rgba(201,151,58,.18)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.2rem',flexShrink:0 }}>📋</div>
          <div style={{ flex:1 }}>
            <strong style={{ display:'block',fontSize:'.83rem',color:'#a07828',marginBottom:'.15rem' }}>لم تُكمل استبيان هذا الأسبوع بعد</strong>
            <p style={{ fontSize:'.73rem',color:'var(--muted)',margin:0,lineHeight:1.5 }}>أسئلة الـ GAD-7 والـ PHQ-9 تساعد طبيبك على متابعة تطور حالتك.</p>
          </div>
          <button onClick={onStartAssessment} style={{
            background:'#c9973a',color:'#fff',border:'none',borderRadius:99,
            padding:'.45rem 1rem',fontSize:'.74rem',fontWeight:700,cursor:'pointer',flexShrink:0,
          }}>ابدأ الآن</button>
        </div>
      )}

      {/* Status Card */}
      <div className="card" style={{ marginBottom:'1.1rem' }}>
        <div className="card-hd">
          <span className="card-title">ملخص الحالة النفسية</span>
          <span style={{ fontSize:'.68rem',color:'var(--muted)' }}>
            {lastAssessment ? new Date(lastAssessment.date).toLocaleDateString('ar-EG',{day:'numeric',month:'long'}) : 'لم يتم تقييم بعد'}
          </span>
        </div>
        <div className="card-body" style={{ padding:'1.1rem 1.2rem' }}>
          <div style={{ display:'flex',alignItems:'center',gap:'1rem' }}>
            <div style={{ width:52,height:52,borderRadius:14,flexShrink:0,background:`${statusColor}18`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.6rem' }}>
              {statusInfo.icon}
            </div>
            <div style={{ flex:1 }}>
              <div style={{ display:'inline-block',background:`${statusColor}15`,color:statusColor,borderRadius:99,padding:'.25rem .85rem',fontSize:'.76rem',fontWeight:700,marginBottom:'.35rem' }}>
                {statusInfo.text}
              </div>
              <p style={{ fontSize:'.73rem',color:'var(--muted)',margin:0,lineHeight:1.5 }}>{statusInfo.note}</p>
            </div>
          </div>

          {lastAssessment && (
            <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:'.6rem',marginTop:'.9rem' }}>
              {[
                { label:'PHQ-9 (الاكتئاب)',score:lastAssessment.phqScore,max:27,type:'phq9' },
                { label:'GAD-7 (القلق)',   score:lastAssessment.gadScore,max:21,type:'gad7' },
              ].map(item => {
                const sev = getSeverity(item.score, item.type)
                return (
                  <div key={item.label} style={{ background:sev.bg,borderRadius:12,padding:'.7rem .9rem',border:`1px solid ${sev.color}22` }}>
                    <div style={{ fontSize:'.65rem',color:'var(--muted)',marginBottom:'.2rem' }}>{item.label}</div>
                    <div style={{ display:'flex',alignItems:'baseline',gap:'.3rem' }}>
                      <span style={{ fontSize:'1.3rem',fontWeight:700,fontFamily:'Fraunces,serif',color:sev.color }}>{item.score}</span>
                      <span style={{ fontSize:'.65rem',color:'var(--muted)' }}>/{item.max}</span>
                    </div>
                    <div style={{ fontSize:'.68rem',fontWeight:700,color:sev.color }}>{sev.label}</div>
                  </div>
                )
              })}
            </div>
          )}

          <button onClick={onStartAssessment} style={{
            width:'100%',marginTop:'1rem',
            background:'linear-gradient(135deg,var(--sage),#6aad78)',color:'#fff',
            border:'none',borderRadius:99,padding:'.65rem',fontSize:'.82rem',
            fontWeight:700,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',gap:'.5rem',
          }}>👨‍⚕️ استشارة مختص</button>
        </div>
      </div>

      {/* Risk Chart */}
      <div className="card" style={{ marginBottom:'1.1rem' }}>
        <div className="card-hd">
          <span className="card-title">تطور درجة المخاطر</span>
          <span style={{ fontSize:'.68rem',color:'var(--muted)' }}>آخر 7 أسابيع</span>
        </div>
        <div className="card-body" style={{ padding:'1rem 1.2rem 1.2rem' }}>
          <RiskChart data={riskHistory} />
          <div style={{ marginTop:'.85rem',background:'var(--cream)',borderRadius:10,padding:'.65rem .9rem',fontSize:'.73rem',color:'var(--muted)',lineHeight:1.55 }}>
            💡 تُحسب درجة المخاطر بناءً على نتائج استبياناتك الأسبوعية PHQ-9 وGAD-7.
          </div>
        </div>
      </div>

      {/* Tips Card */}
      <div className="card" style={{ marginBottom:'1.1rem' }}>
        <div className="card-hd"><span className="card-title">نصائح مخصصة لك</span></div>
        <div className="card-body" style={{ padding:'.8rem 1.2rem' }}>
          <div style={{ display:'flex',flexDirection:'column',gap:'.7rem' }}>
            {tips.map((tip, i) => (
              <div key={i} style={{ display:'flex',alignItems:'flex-start',gap:'.85rem',padding:'.75rem',background:'var(--cream)',borderRadius:12,border:'1px solid var(--bd)' }}>
                <div style={{ width:36,height:36,borderRadius:10,background:'var(--sage-p)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.1rem',flexShrink:0 }}>
                  {tip.icon}
                </div>
                <div>
                  <strong style={{ display:'block',fontSize:'.8rem',color:'var(--dark)',marginBottom:'.2rem' }}>{tip.title}</strong>
                  <p style={{ fontSize:'.73rem',color:'var(--muted)',margin:0,lineHeight:1.5 }}>{tip.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Start CTA */}
      <div onClick={onStartAssessment} style={{
        background:'linear-gradient(135deg,#1a2744,#243258)',borderRadius:'var(--r-l)',padding:'1.4rem 1.8rem',
        display:'flex',alignItems:'center',gap:'1.2rem',cursor:'pointer',transition:'all .25s',
        position:'relative',overflow:'hidden',boxShadow:'0 8px 24px rgba(26,39,68,.25)',
      }}>
        <div style={{ position:'absolute',left:-20,top:-20,width:140,height:140,borderRadius:'50%',background:'rgba(255,255,255,.04)' }} />
        <div style={{ width:52,height:52,borderRadius:14,background:'rgba(74,124,89,.25)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.5rem',flexShrink:0 }}>🧠</div>
        <div style={{ flex:1,position:'relative' }}>
          <div style={{ fontSize:'.65rem',fontWeight:700,letterSpacing:'.1em',textTransform:'uppercase',color:'var(--sage-l)',marginBottom:'.25rem' }}>تقييم دوري</div>
          <strong style={{ display:'block',color:'var(--cream)',fontFamily:'Fraunces,serif',fontSize:'1.05rem',marginBottom:'.25rem' }}>ابدأ استبيان الصحة النفسية</strong>
          <p style={{ color:'rgba(255,255,255,.5)',fontSize:'.75rem',margin:0 }}>PHQ-9 وGAD-7 · معتمد طبياً · ~7 دقائق</p>
        </div>
        <div style={{ color:'var(--sage-l)',fontSize:'1.3rem' }}>←</div>
      </div>

      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}`}</style>
    </div>
  )
}

// ─── Selection Screen ─────────────────────────────────────────────────────────
function SelectionScreen({ onSelect, onShowDashboard }) {
  const [hovering, setHovering] = useState(null)
  const tests = [
    {
      id:'gad7',icon:'🌊',title:'مقياس الاطمئنان الذهني',subtitle:'GAD-7 · تقييم القلق',
      desc:'7 أسئلة لفهم مستوى القلق والتوتر لديك خلال الأسبوعين الماضيين.',
      color:'#4a8fb5',bg:'linear-gradient(135deg,rgba(74,143,181,.12),rgba(74,143,181,.04))',
      border:'rgba(74,143,181,.25)',time:'~4 د',tags:['القلق','التوتر','الخوف'],
    },
    {
      id:'phq9',icon:'☀️',title:'مقياس المزاج والطاقة',subtitle:'PHQ-9 · تقييم الاكتئاب',
      desc:'9 أسئلة لتقييم مزاجك وطاقتك وصحتك النفسية خلال الأسبوعين الماضيين.',
      color:'#c9973a',bg:'linear-gradient(135deg,rgba(201,151,58,.12),rgba(201,151,58,.04))',
      border:'rgba(201,151,58,.25)',time:'~5 د',tags:['المزاج','الطاقة','النوم'],
    },
  ]

  return (
    <div style={{ maxWidth:580,margin:'0 auto',direction:'rtl' }}>
      <div style={{ background:'linear-gradient(135deg,var(--sage),#6a9e78)',borderRadius:20,padding:'2rem',marginBottom:'1.5rem',position:'relative',overflow:'hidden' }}>
        <div style={{ position:'absolute',left:-30,top:-30,width:160,height:160,borderRadius:'50%',background:'rgba(255,255,255,.08)' }} />
        <div style={{ position:'relative' }}>
          <div style={{ fontSize:'2rem',marginBottom:'.5rem' }}>🧠</div>
          <h2 style={{ fontFamily:'Fraunces,serif',color:'#fff',fontSize:'1.4rem',marginBottom:'.4rem' }}>استبيان الصحة النفسية الدوري</h2>
          <p style={{ color:'rgba(255,255,255,.72)',fontSize:'.82rem',lineHeight:1.6 }}>أدوات معتمدة طبياً تساعدك وطبيبك على فهم حالتك النفسية بدقة.</p>
        </div>
      </div>

      <p style={{ fontSize:'.8rem',color:'var(--muted)',marginBottom:'1rem',textAlign:'center' }}>اختر الاستبيان المناسب لك اليوم</p>

      <div style={{ display:'flex',flexDirection:'column',gap:'.85rem' }}>
        {tests.map(t => (
          <button key={t.id} onClick={() => onSelect(t.id)}
            onMouseEnter={() => setHovering(t.id)} onMouseLeave={() => setHovering(null)}
            style={{
              width:'100%',textAlign:'right',border:'2px solid',
              borderColor:hovering===t.id?t.color:t.border,borderRadius:20,padding:'1.4rem 1.5rem',
              background:hovering===t.id?t.bg:'var(--white)',cursor:'pointer',transition:'all .25s',
              transform:hovering===t.id?'translateY(-2px)':'none',
              boxShadow:hovering===t.id?`0 8px 24px ${t.color}20`:'var(--sh)',
            }}>
            <div style={{ display:'flex',alignItems:'flex-start',gap:'1rem' }}>
              <div style={{ width:52,height:52,borderRadius:14,flexShrink:0,background:`${t.color}18`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.6rem' }}>{t.icon}</div>
              <div style={{ flex:1 }}>
                <div style={{ display:'flex',alignItems:'center',gap:'.5rem',marginBottom:'.25rem' }}>
                  <strong style={{ fontFamily:'Fraunces,serif',fontSize:'1.05rem',color:'var(--dark)' }}>{t.title}</strong>
                  <span style={{ fontSize:'.65rem',fontWeight:700,color:t.color,background:`${t.color}15`,borderRadius:99,padding:'.15rem .5rem' }}>{t.time}</span>
                </div>
                <div style={{ fontSize:'.72rem',fontWeight:700,color:t.color,marginBottom:'.4rem' }}>{t.subtitle}</div>
                <p style={{ fontSize:'.78rem',color:'var(--muted)',lineHeight:1.55,margin:'0 0 .7rem' }}>{t.desc}</p>
                <div style={{ display:'flex',gap:'.4rem',flexWrap:'wrap' }}>
                  {t.tags.map(tag => <span key={tag} style={{ fontSize:'.63rem',fontWeight:700,color:t.color,background:`${t.color}12`,borderRadius:99,padding:'.15rem .55rem' }}>{tag}</span>)}
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>

      <button onClick={onShowDashboard} style={{
        width:'100%',marginTop:'1rem',background:'var(--cream)',border:'1px solid var(--bd)',
        borderRadius:14,padding:'.75rem',fontSize:'.8rem',fontWeight:700,color:'var(--muted)',cursor:'pointer',
      }}>
        📊 عرض ملخص حالتي النفسية
      </button>

      <p style={{ textAlign:'center',fontSize:'.72rem',color:'var(--muted)',marginTop:'1rem',lineHeight:1.6 }}>
        🔒 إجاباتك خاصة ومؤمنة. النتائج تُشارك مع طبيبك المعالج فقط.
      </p>
    </div>
  )
}

// ─── Main Export ──────────────────────────────────────────────────────────────
export default function MentalHealthAssessment({ onBackToDashboard }) {
  const [phase, setPhase]               = useState('dashboard')
  const [selectedType, setSelectedType] = useState(null)
  const [finalAnswers, setFinalAnswers] = useState(null)
  const [extraData, setExtraData]       = useState(null)

  // Mock — replace with real API call
  const [lastAssessment] = useState({
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    week: 'last-week',   // different from WEEK_KEY() to demo the alert
    phqScore: 11, gadScore: 9,
    phqLevel: 3,  gadLevel: 2,
  })

  const handleSelect   = (type) => { setSelectedType(type); setPhase('taking') }
  const handleComplete = async (answers, extra) => {
    const score = answers.reduce((s, v) => s + v, 0)
    const maxScore = selectedType === 'phq9' ? 27 : 21
    const sev = getSeverity(score, selectedType)
    const suicidalIdeation = selectedType === 'phq9' && answers[8] > 0
    patientBridge.submitAssessment({ type: selectedType, answers, score, severity: sev.label, suicidalIdeation, extraData: extra }).catch(() => {})
    setFinalAnswers(answers); setExtraData(extra); setPhase('results')
  }
  const handleBack = () => { setPhase('select'); setSelectedType(null); setFinalAnswers(null); setExtraData(null) }
  const questions = selectedType === 'phq9' ? PHQ9_QUESTIONS : GAD7_QUESTIONS

  return (
    <div className="page">
      {phase === 'dashboard' && (
        <MentalCheckInDashboard lastAssessment={lastAssessment} riskHistory={MOCK_RISK_HISTORY} onStartAssessment={() => setPhase('select')} />
      )}
      {phase === 'select' && (
        <SelectionScreen onSelect={handleSelect} onShowDashboard={() => setPhase('dashboard')} />
      )}
      {phase === 'taking' && selectedType && (
        <AssessmentFlow type={selectedType} onComplete={handleComplete} onBack={() => setPhase('select')} />
      )}
      {phase === 'results' && finalAnswers && (
        <ResultsView answers={finalAnswers} extraData={extraData} type={selectedType} questions={questions} onBack={handleBack} onDashboard={onBackToDashboard} />
      )}
    </div>
  )
}
