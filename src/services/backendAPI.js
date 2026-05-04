import axios from 'axios'
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL
    ? `${import.meta.env.VITE_API_BASE_URL}/api`
    : '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('mc_token')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  (error) => Promise.reject(error)
)
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status
    const message = error.response?.data?.message || error.message || 'Something went wrong'

    // Auto logout on 401
    if (status === 401) {
      localStorage.removeItem('mc_token')
      localStorage.removeItem('mc_user')
      window.location.href = '/login'
    }

    return Promise.reject({ status, message, data: error.response?.data })
  }
)

export default api
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),

  refresh: () => api.post('/auth/refresh'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),

  resetPassword: (data) => api.post('/auth/reset-password', data),
}

export const patientAPI = {
  getDashboard: () => api.get('/patient/dashboard'),

  getAppointments: () => api.get('/patient/appointments'),

  bookAppointment: (data) => api.post('/patient/appointments', data),

  cancelAppointment: (id) => api.delete(`/patient/appointments/${id}`),

  rescheduleAppointment: (id, data) => api.patch(`/patient/appointments/${id}/reschedule`, data),

  getMoodHistory: () => api.get('/patient/mood'),

 
  logMood: (data) => api.post('/patient/mood', data),

  getTreatmentPlan: () => api.get('/patient/treatment-plan'),

  updateTaskStatus: (taskId, completed) =>
    api.patch(`/patient/treatment-plan/tasks/${taskId}`, { completed }),

  getProfile: () => api.get('/patient/profile'),

  updateProfile: (data) => api.patch('/patient/profile', data),

  getDoctors: (params) => api.get('/patient/doctors', { params }),
}

export const doctorAPI = {
  
  getDashboard: () => api.get('/doctor/dashboard'),

  getSchedule: (date) => api.get('/doctor/schedule', { params: { date } }),

  getPatients: () => api.get('/doctor/patients'),

 
  getPatientDetail: (id) => api.get(`/doctor/patients/${id}`),

 
  createSessionNote: (data) => api.post('/doctor/session-notes', data),

  getSessionNotes: (patientId) =>
    api.get('/doctor/session-notes', { params: { patientId } }),

  createTreatmentPlan: (data) => api.post('/doctor/treatment-plans', data),

  getProfile: () => api.get('/doctor/profile'),

  updateProfile: (data) => api.patch('/doctor/profile', data),
}

export const qaAPI = {
  
  getQuestions: (params) => api.get('/qa/questions', { params }),

  submitQuestion: (data) => api.post('/qa/questions', data),

  postAnswer: (questionId, answer) =>
    api.post(`/qa/questions/${questionId}/answer`, { answer }),

  voteQuestion: (questionId, type) =>
    api.post(`/qa/questions/${questionId}/vote`, { type }),
}

export const messagesAPI = {
  
  getConversations: () => api.get('/messages/conversations'),

  getMessages: (conversationId) =>
    api.get(`/messages/conversations/${conversationId}`),
  sendMessage: (conversationId, data) =>
    api.post(`/messages/conversations/${conversationId}`, data),
}
