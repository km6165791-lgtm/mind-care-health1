/**
 * apiConfig.js — Bridge Layer (Mock → Real API)
 *
 * HOW TO SWITCH TO REAL API:
 * 1. Set VITE_API_BASE_URL in your .env file
 * 2. Replace each mock function body with the corresponding call from backendAPI.js
 *    e.g. authBridge.login = (data) => authAPI.login(data)
 * 3. For Google OAuth: set VITE_GOOGLE_CLIENT_ID in .env
 *
 * Mock data simulates real API delays and response shapes.
 */

import { MOCK } from '@utils/mockData'

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms))

// ─── Auth Bridge ────────────────────────────────────────────────────────────
export const authBridge = {

  login: async ({ email, password }) => {
    await delay(800)
    const isDoctor = email.toLowerCase().includes('doctor') || email.toLowerCase().includes('dr')
    return {
      token: 'mock-jwt-' + Date.now(),
      user: {
        _id: 'u' + Date.now(),
        name: isDoctor ? 'Dr. Sarah Ahmed' : 'Sarah Al-Rashid',
        email,
        role: isDoctor ? 'doctor' : 'patient',
        specialization: isDoctor ? 'Clinical Psychology' : undefined,
        avatar: null,
      },
    }
  },

  register: async (data) => {
    await delay(900)
    return {
      token: 'mock-jwt-' + Date.now(),
      user: {
        _id: 'u' + Date.now(),
        name: data.name,
        email: data.email,
        role: data.role,
        specialization: data.specialization,
        licenseNumber: data.licenseNumber,
        avatar: null,
      },
    }
  },

  // Google OAuth — mock returns a fake Google user
  // Real: redirect to /api/auth/google or use @react-oauth/google with VITE_GOOGLE_CLIENT_ID
  loginWithGoogle: async (role = 'patient') => {
    await delay(700)
    return {
      token: 'mock-google-jwt-' + Date.now(),
      user: {
        _id: 'g' + Date.now(),
        name: 'Google User',
        email: 'user@gmail.com',
        role,
        avatar: 'https://lh3.googleusercontent.com/a/default-user=s64',
        provider: 'google',
      },
    }
  },

  logout: async () => {
    await delay(200)
    return { success: true }
  },

  getMe: async () => {
    const saved = localStorage.getItem('mc_user')
    if (!saved) throw new Error('No user')
    return { user: JSON.parse(saved) }
  },

  forgotPassword: async (email) => {
    await delay(800)
    return { success: true, message: 'Reset email sent' }
  },

  resetPassword: async (token, password) => {
    await delay(800)
    return { success: true }
  },

  updateProfile: async (data) => {
    await delay(700)
    return { success: true, user: data }
  },

  uploadAvatar: async (file) => {
    await delay(1000)
    return { avatarUrl: URL.createObjectURL(file) }
  },
}

// ─── Patient Bridge ─────────────────────────────────────────────────────────
export const patientBridge = {
  getDashboard:             async ()        => { await delay(); return MOCK.patient.dashboard },
  getAppointments:          async ()        => { await delay(); return { appointments: MOCK.patient.appointments } },
  bookAppointment:          async (data)    => { await delay(600); return { success: true, appointment: { id: 'a' + Date.now(), ...data } } },
  cancelAppointment:        async (id)      => { await delay(500); return { success: true } },
  rescheduleAppointment:    async (id, d)   => { await delay(600); return { success: true } },
  getMoodHistory:           async ()        => { await delay(); return { entries: MOCK.patient.moodHistory } },
  logMood:                  async (data)    => { await delay(600); return { success: true } },
  getTreatmentPlan:         async ()        => { await delay(); return { tasks: MOCK.patient.treatmentTasks } },
  updateTaskStatus:         async (id, done)=> { await delay(300); return { success: true } },
  getQAQuestions:           async ()        => { await delay(); return { questions: MOCK.patient.qaQuestions } },
  submitQuestion:           async (data)    => { await delay(700); return { success: true } },
  voteQuestion:             async (id, t)   => { await delay(300); return { success: true } },
  getProfile:               async ()        => { await delay(); return { profile: MOCK.patient.profile } },
  updateProfile:            async (data)    => { await delay(700); return { success: true } },
  getDoctors:               async (f = {})  => { await delay(); return { doctors: MOCK.doctors } },
  getDoctorProfile:         async (id)      => { await delay(); return { doctor: MOCK.doctors.find(d => d.id === id) || MOCK.doctors[0] } },
  rateDoctor:               async (dId, d)  => { await delay(600); return { success: true } },
  submitStory:              async (data)    => { await delay(700); return { success: true } },

  // ─── Mental Health Assessment (PHQ-9 / GAD-7) ───────────────────────────
  // Real API: POST /api/patient/assessment
  // Body: { type: 'phq9'|'gad7', answers: number[], score: number, severity: string, suicidalIdeation?: boolean }
  // Returns: { id, score, severity, riskScore, savedAt }
  submitAssessment: async (data) => {
    await delay(800)
    return {
      success: true,
      assessment: {
        id: 'asmnt_' + Date.now(),
        type: data.type,
        score: data.score,
        severity: data.severity,
        riskScore: Math.min(100, Math.round((data.score / (data.type === 'phq9' ? 27 : 21)) * 100)),
        suicidalIdeation: data.suicidalIdeation || false,
        savedAt: new Date().toISOString(),
      }
    }
  },

  // Real API: GET /api/patient/assessments?limit=10
  getAssessmentHistory: async () => {
    await delay(400)
    return { assessments: [] }
  },
}

// ─── Doctor Bridge ──────────────────────────────────────────────────────────
export const doctorBridge = {
  getDashboard:         async ()        => { await delay(); return MOCK.doctor.dashboard },
  getSchedule:          async ()        => { await delay(); return { sessions: MOCK.doctor.schedule } },
  getPatients:          async ()        => { await delay(); return { patients: MOCK.doctor.patients } },
  getPatientDetails:    async (id)      => {
    await delay()
    const patient = MOCK.doctor.patients.find(p => p.id === id) || MOCK.doctor.patients[0]
    return { patient, appointments: MOCK.patient.appointments, moodHistory: MOCK.patient.moodHistory, treatmentPlan: { tasks: MOCK.patient.treatmentTasks }, notes: [] }
  },
  createTreatmentPlan:  async (data)    => { await delay(700); return { success: true, plan: { id: 'p' + Date.now(), ...data } } },
  updateTreatmentPlan:  async (id, d)   => { await delay(600); return { success: true } },
  saveSessionNote:      async (data)    => { await delay(600); return { success: true, note: { id: 'n' + Date.now(), ...data } } },
  getPatientPDF:        async (id)      => { await delay(1000); return null },
  getQAQuestions:       async ()        => { await delay(); return { questions: MOCK.doctor.qaQuestions } },
  postQAAnswer:         async (qId, a)  => { await delay(600); return { success: true } },
  getProfile:           async ()        => { await delay(); return { profile: MOCK.doctor.profile } },
  updateProfile:        async (data)    => { await delay(700); return { success: true } },
}

// ─── Stories Bridge ─────────────────────────────────────────────────────────
export const storiesBridge = {
  getStories:   async () => { await delay(); return { stories: MOCK.stories || [] } },
  submitStory:  async (data) => { await delay(700); return { success: true } },
}
