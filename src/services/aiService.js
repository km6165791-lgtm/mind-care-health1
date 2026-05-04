import axios from 'axios'

const ai = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL
    ? `${import.meta.env.VITE_API_BASE_URL}/api/ai`
    : '/api/ai',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
})

ai.interceptors.request.use((config) => {
  const token = localStorage.getItem('mc_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

async function fallbackDirect(userMessage, systemPrompt, history = []) {
  const key = import.meta.env?.VITE_ANTHROPIC_API_KEY
  if (!key) throw new Error('AI service not available. Please configure backend.')

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': key,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: systemPrompt,
      messages: [...history, { role: 'user', content: userMessage }],
    }),
  })
  const data = await response.json()
  return data.content?.find((b) => b.type === 'text')?.text ?? ''
}

async function callAI(endpoint, payload, fallbackFn) {
  try {
    const res = await ai.post(endpoint, payload)
    return res.data?.reply ?? res.data?.text ?? ''
  } catch {
    if (import.meta.env.DEV && fallbackFn) return fallbackFn()
    throw new Error('AI service temporarily unavailable')
  }
}
export async function getAIWellnessReply(userMessage, chatHistory = []) {
  const history = chatHistory.map((m) => ({
    role: m.from === 'me' ? 'user' : 'assistant',
    content: m.text,
  }))

  return callAI(
    '/chat',
    { message: userMessage, history },
    () => fallbackDirect(userMessage,
      `You are MindCare's AI wellness assistant — warm, empathetic, professional.
Provide emotional support and coping strategies. NOT a replacement for therapy.
Keep replies concise (2-4 sentences) and compassionate.`, history)
  )
}
export async function generateSessionNote(patientName, sessionDetails) {
  return callAI(
    '/note',
    { patientName, sessionDetails },
    () => fallbackDirect(
      `Generate SOAP note for "${patientName}". Details: ${sessionDetails}. Format: S/O/A/P each 1-2 sentences.`,
      `You are a clinical documentation assistant. Generate professional SOAP notes. Be objective and concise.`
    )
  )
}

export async function suggestTreatmentPlan(symptoms, goals) {
  return callAI(
    '/plan',
    { symptoms, goals },
    () => fallbackDirect(
      `Patient symptoms: ${symptoms}. Goals: ${goals}. Suggest evidence-based treatment plan (3-5 bullet points).`,
      `You are a clinical decision-support tool. Provide evidence-based suggestions. Always recommend professional oversight.`
    )
  )
}

export async function answerPatientQuestion(question) {
  return callAI(
    '/answer',
    { question },
    () => fallbackDirect(question,
      `You are a mental health educator. Answer clearly and compassionately. Under 150 words. Recommend professional consultation.`
    )
  )
}
