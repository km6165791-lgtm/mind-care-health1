// ── Mock Data ─────────────────────────────────────────────────────────────
export const MOCK = {
  doctors: [
    { id:'dr1', emoji:'👩‍⚕️', name:'Dr. Sarah Ahmed',  spec:'Clinical Psychology', rating:'4.9', reviews:284, stars:'★★★★★', tags:['Anxiety','Trauma','CBT'],      grad:'#b7dfbb,#4a7c59',  bio:'Board-certified clinical psychologist with 12 years specializing in anxiety, trauma, and CBT.',        experience:'12 years', availability:'Mon-Fri',     price:150 },
    { id:'dr2', emoji:'👨‍⚕️', name:'Dr. Omar Hassan',   spec:'CBT Therapy',         rating:'4.8', reviews:193, stars:'★★★★★', tags:['Depression','OCD','CBT'],      grad:'#aacfe0,#5b9ab8',  bio:'Expert CBT therapist focused on depression, OCD, and behavioral change.',                               experience:'9 years',  availability:'Sun-Thu',     price:130 },
    { id:'dr3', emoji:'👩‍⚕️', name:'Dr. Layla Nour',    spec:'Psychiatry',           rating:'4.7', reviews:156, stars:'★★★★☆', tags:['PTSD','Grief','Medication'],   grad:'#e8b5a7,#c4634a',  bio:'Psychiatrist specializing in trauma, PTSD, grief counseling and medication management.',               experience:'15 years', availability:'Mon-Wed-Fri', price:180 },
    { id:'dr4', emoji:'👨‍⚕️', name:'Dr. Karim Youssef', spec:'Anxiety & Depression', rating:'5.0', reviews:211, stars:'★★★★★', tags:['Panic','Burnout','ACT'],       grad:'#e8d2a0,#c9973a',  bio:'ACT specialist helping patients overcome panic disorders, burnout, and anxiety.',                      experience:'10 years', availability:'Tue-Thu-Sat', price:140 },
    { id:'dr5', emoji:'👩‍⚕️', name:'Dr. Hana Karimi',   spec:'Counseling',           rating:'4.6', reviews:98,  stars:'★★★★☆', tags:['Relationships','Family','CBT'],  grad:'#d4b8e0,#9b59b6',  bio:'Family and relationship counselor specializing in communication and life transitions.',                experience:'7 years',  availability:'Mon-Thu',     price:120 },
    { id:'dr6', emoji:'👨‍⚕️', name:'Dr. Tarek Farouk',  spec:'Trauma Therapy',       rating:'4.8', reviews:147, stars:'★★★★★', tags:['Trauma','EMDR','PTSD'],        grad:'#b8d4e0,#4a7c8a',  bio:'Trauma-informed therapist trained in EMDR. Specializes in complex PTSD and childhood trauma.',        experience:'11 years', availability:'Sun-Tue-Thu', price:160 },
  ],

  patient: {
    dashboard: {
      sessionCount: 8,
      moodScore: 7.4,
      moodTrend: '+0.8 this week',
      planProgress: 68,
      aiChats: 23,
      upcomingSessions: [
        { day:'24', month:'Apr', doctor:'Dr. Sarah Ahmed',  spec:'Clinical Psychology', time:'10:00 AM', hi:true },
        { day:'28', month:'Apr', doctor:'Dr. Omar Hassan',  spec:'CBT Therapy',         time:'2:00 PM'          },
        { day:'05', month:'May', doctor:'Dr. Layla Nour',   spec:'Psychiatry',          time:'11:30 AM'         },
      ],
      weekMood: [
        { day:'M', emoji:'😊', cls:'g'  },
        { day:'T', emoji:'😐', cls:'n'  },
        { day:'W', emoji:'😟', cls:'b'  },
        { day:'T', emoji:'😊', cls:'g'  },
        { day:'F', emoji:'😄', cls:'vg' },
        { day:'S', emoji:'😊', cls:'g'  },
        { day:'S', emoji:'😐', cls:'n'  },
      ],
    },

    appointments: [
      { id:'a1', day:'24', month:'Apr', doctor:'Dr. Sarah Ahmed',  spec:'Clinical Psychology', time:'10:00 AM', hi:true },
      { id:'a2', day:'28', month:'Apr', doctor:'Dr. Omar Hassan',  spec:'CBT Therapy',         time:'2:00 PM'          },
      { id:'a3', day:'05', month:'May', doctor:'Dr. Layla Nour',   spec:'Psychiatry',          time:'11:30 AM'         },
    ],

    moodHistory: [4,5,3,6,7,6,8,7,9,8,7,8,9,7,8,6,7,8,9,8,7,9,8,7,8,9,8,7,8,9],

    treatmentTasks: [
      { id:'t1', title:'Daily Mindfulness (10 min)',     sub:'Morning mindfulness meditation',    done:true  },
      { id:'t2', title:'Thought Journal',                sub:'Record negative thought patterns',  done:true  },
      { id:'t3', title:'Progressive Muscle Relaxation',  sub:'Evening relaxation routine',        done:false },
      { id:'t4', title:'Social Interaction Goal',        sub:'One positive social interaction',   done:false },
      { id:'t5', title:'Breathing Exercises',            sub:'4-7-8 technique, twice daily',      done:true  },
      { id:'t6', title:'Weekly Check-in with Dr. Ahmed', sub:'Thursday 10:00 AM',                done:false },
    ],

    qaQuestions: [
      { id:'q1', q:'How can I manage anxiety before important events?', a:'Practice the 5-4-3-2-1 grounding technique: identify 5 things you see, 4 you touch, 3 you hear, 2 you smell, 1 you taste.', votes:47 },
      { id:'q2', q:'What is the difference between CBT and DBT therapy?', a:'CBT focuses on changing negative thought patterns; DBT adds mindfulness and emotional regulation. CBT is shorter-term, DBT is used for emotion dysregulation.', votes:32 },
      { id:'q3', q:'How long does therapy take to show results?', a:'Most people notice improvement within 6–12 sessions. Consistency and active participation accelerate progress significantly.', votes:28 },
    ],

    profile: {
      name: 'Sarah Al-Rashid',
      email: 'sarah@example.com',
      phone: '+20 10 1234 5678',
      dateOfBirth: '1995-06-15',
    },

    notifications: [
      { id:'n1', type:'appointment', title:'Session Reminder',       body:"Your session with Dr. Sarah Ahmed is tomorrow at 10:00 AM",  time:'2h ago',  read:false },
      { id:'n2', type:'message',     title:'New Message',            body:'Dr. Omar Hassan sent you a message about your progress',    time:'5h ago',  read:false },
      { id:'n3', type:'plan',        title:'Treatment Task Due',     body:"Don't forget your daily mindfulness session today",          time:'1d ago',  read:true  },
      { id:'n4', type:'system',      title:'New Doctor Available',   body:'Dr. Hana Karimi has joined — specialized in relationships', time:'2d ago',  read:true  },
      { id:'n5', type:'appointment', title:'Appointment Confirmed',  body:'Your session on Apr 28 with Dr. Omar Hassan is confirmed',  time:'3d ago',  read:true  },
    ],
  },

  doctor: {
    dashboard: {
      totalPatients: 32,
      todaySessions: 5,
      avgRating: '4.9',
      unreadMessages: 3,
      todaySchedule: [
        { time:'09:00', period:'AM', name:'Nour Al-Rashid',  spec:'Anxiety Session',    status:'done' },
        { time:'10:30', period:'AM', name:'Youssef M.',       spec:'CBT Follow-up',      status:'done' },
        { time:'12:00', period:'PM', name:'Amira K.',         spec:'Depression Review',  status:'now'  },
        { time:'02:00', period:'PM', name:'Khaled R.',        spec:'Panic Disorder',     status:''     },
        { time:'04:00', period:'PM', name:'Layla F.',         spec:'Initial Assessment', status:''     },
      ],
      urgentPatients: [
        { name:'Youssef M.', note:'Missed last 2 sessions – follow-up needed', dot:'😔', st:'at' },
        { name:'Amira K.',   note:'Good progress this week – mood improving',   dot:'😊', st:'ok' },
        { name:'Rania S.',   note:'Reported increased anxiety – check in soon', dot:'😟', st:'at' },
      ],
    },

    schedule: [
      { time:'09:00', period:'AM', name:'Nour Al-Rashid', spec:'Anxiety Session',    status:'done' },
      { time:'10:30', period:'AM', name:'Youssef M.',      spec:'CBT Follow-up',      status:'done' },
      { time:'12:00', period:'PM', name:'Amira K.',        spec:'Depression Review',  status:'now'  },
      { time:'02:00', period:'PM', name:'Khaled R.',       spec:'Panic Disorder',     status:''     },
      { time:'04:00', period:'PM', name:'Layla F.',        spec:'Initial Assessment', status:''     },
    ],

    weekSchedule: {
      'Mon': [
        { time:'09:00', name:'Nour Al-Rashid',  spec:'Anxiety',    status:'done' },
        { time:'11:00', name:'Youssef M.',       spec:'CBT',        status:'done' },
        { time:'14:00', name:'Amira K.',         spec:'Depression', status:'now'  },
        { time:'16:00', name:'Khaled R.',        spec:'Panic',      status:''     },
      ],
      'Tue': [
        { time:'10:00', name:'Layla F.',  spec:'Assessment', status:'' },
        { time:'13:00', name:'Omar S.',   spec:'Trauma',     status:'' },
        { time:'15:30', name:'Rania S.',  spec:'Anxiety',    status:'' },
      ],
      'Wed': [
        { time:'09:00', name:'Hassan M.',       spec:'OCD',       status:'' },
        { time:'11:30', name:'Sara K.',         spec:'Depression', status:'' },
        { time:'14:00', name:'Nour Al-Rashid',  spec:'Follow-up', status:'' },
      ],
      'Thu': [
        { time:'10:00', name:'Youssef M.', spec:'CBT',      status:'' },
        { time:'12:00', name:'Amira K.',   spec:'Check-in', status:'' },
        { time:'16:00', name:'Layla F.',   spec:'Session 2',status:'' },
      ],
      'Fri': [
        { time:'09:30', name:'Khaled R.', spec:'Panic',  status:'' },
        { time:'11:00', name:'Omar S.',   spec:'Trauma', status:'' },
      ],
      'Sat': [],
      'Sun': [
        { time:'10:00', name:'Rania S.', spec:'Anxiety',   status:'' },
        { time:'12:00', name:'Sara K.',  spec:'Follow-up', status:'' },
      ],
    },

    patients: [
      { id:'p1', name:'Nour Al-Rashid', emoji:'😊', info:'Anxiety · 8 sessions',       st:'st-ok',  stl:'Active'    },
      { id:'p2', name:'Youssef M.',      emoji:'😔', info:'Depression · 5 sessions',    st:'st-at',  stl:'Attention' },
      { id:'p3', name:'Amira K.',        emoji:'😌', info:'CBT · 12 sessions',          st:'st-ok',  stl:'Progress'  },
      { id:'p4', name:'Khaled R.',       emoji:'😰', info:'Panic Disorder · 3 sessions',st:'st-at',  stl:'Attention' },
      { id:'p5', name:'Layla F.',        emoji:'🌱', info:'Assessment · 1 session',     st:'st-new', stl:'New'       },
      { id:'p6', name:'Omar S.',         emoji:'😔', info:'Trauma · 6 sessions',        st:'st-ok',  stl:'Active'    },
    ],

    qaQuestions: [
      { id:'q1', q:'How can I manage anxiety before important events?',              patient:'Nour Al-Rashid', votes:47 },
      { id:'q2', q:'What is the difference between CBT and DBT therapy?',             patient:'Youssef M.',     votes:32 },
      { id:'q3', q:'Is it normal to feel worse before getting better in therapy?',   patient:'Amira K.',       votes:19 },
    ],

    notifications: [
      { id:'n1', type:'patient',     title:'New Patient Request', body:'Rania S. has requested to be assigned to you',               time:'1h ago',  read:false },
      { id:'n2', type:'message',     title:'Patient Message',     body:'Nour Al-Rashid sent you a question about her treatment',     time:'3h ago',  read:false },
      { id:'n3', type:'appointment', title:'Session Reminder',    body:'Your next session with Youssef M. is in 30 minutes',         time:'30m ago', read:false },
      { id:'n4', type:'system',      title:'Rating Received',     body:'You received a new 5-star rating from a patient',            time:'1d ago',  read:true  },
      { id:'n5', type:'plan',        title:'Treatment Plan Alert',body:"Amira K.'s treatment plan needs review this week",           time:'2d ago',  read:true  },
    ],

    profile: {
      name: 'Dr. Sarah Ahmed',
      email: 'dr.sarah@mindcare.com',
      specialization: 'Clinical Psychology',
      licenseNumber: 'PSY-2024-0892',
      phone: '+20 10 9876 5432',
      experience: '12',
      clinicAddress: 'MindCare Clinic, 15 Tahrir Square, Cairo',
    },
  },
}
