# 🧠 MindCare — Mental Health Platform (Frontend)

React + Vite frontend. All data runs on **mock mode** by default — ready to connect to a real backend.

---

## 🚀 Quick Start

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build → /dist
```

---

## 🌐 Deploy to Netlify

1. Push to GitHub
2. Connect repo on netlify.com → New Site
3. Build command: `npm run build`
4. Publish dir: `dist`
5. Add environment variables (see below)

---

## ⚙️ Environment Variables

Create a `.env` file (copy from `.env.example`):

| Variable | Required | Description |
|---|---|---|
| `VITE_API_BASE_URL` | Yes (production) | Backend URL e.g. `https://api.mindcare.app` |
| `VITE_GOOGLE_CLIENT_ID` | For Google OAuth | From Google Cloud Console |
| `VITE_ANTHROPIC_API_KEY` | Optional | Only if no backend AI proxy |

---

## 🔌 Connecting to Backend

All API calls go through **`src/utils/apiConfig.js`** (the bridge layer).

### Switch from Mock → Real API

```js
// src/utils/apiConfig.js
import { authAPI, patientAPI, doctorAPI } from '@services/backendAPI'

export const authBridge = {
  login:    (data)  => authAPI.login(data),
  register: (data)  => authAPI.register(data),
  logout:   ()      => authAPI.logout(),
  getMe:    ()      => authAPI.getMe(),
  forgotPassword: (email)        => authAPI.forgotPassword(email),
  resetPassword:  (token, pass)  => authAPI.resetPassword({ token, password: pass }),
  // Google: redirect to GET /api/auth/google
}
```

### Backend Endpoints Expected

```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/me
POST   /api/auth/forgot-password     { email }
POST   /api/auth/reset-password      { token, password }
GET    /api/auth/google              (OAuth redirect)

GET    /api/patient/dashboard
GET    /api/patient/appointments
POST   /api/patient/appointments
GET    /api/patient/doctors
GET    /api/patient/mood
POST   /api/patient/mood
GET    /api/patient/treatment-plan
GET    /api/patient/profile
PATCH  /api/patient/profile

GET    /api/doctor/dashboard
GET    /api/doctor/patients
GET    /api/doctor/patients/:id
GET    /api/doctor/schedule
POST   /api/doctor/session-notes
POST   /api/doctor/treatment-plans
GET    /api/doctor/profile
PATCH  /api/doctor/profile

GET    /api/qa/questions
POST   /api/qa/questions
POST   /api/qa/questions/:id/answer
POST   /api/qa/questions/:id/vote

GET    /api/messages/conversations
GET    /api/messages/conversations/:id
POST   /api/messages/conversations/:id

POST   /api/ai/chat                  { message, history }
POST   /api/ai/note                  { patientName, sessionDetails }
POST   /api/ai/plan                  { symptoms, goals }
```

### Auth Response Shape (expected from backend)

```json
{
  "token": "jwt-string",
  "user": {
    "_id": "string",
    "name": "string",
    "email": "string",
    "role": "patient | doctor",
    "avatar": "url | null",
    "specialization": "string (doctor only)",
    "licenseNumber": "string (doctor only)"
  }
}
```

---

## 📁 Project Structure

```
src/
├── pages/
│   ├── auth/          LoginPage, RegisterPage, ResetPasswordPage
│   ├── patient/       PatientDashboard, DoctorsList, DoctorProfilePage
│   ├── doctor/        DoctorDashboard, PatientDetails
│   ├── LandingPage    Public landing
│   ├── SplashPage     Entry/splash
│   └── ForgotPasswordPage
├── components/
│   └── shared/        Modal, ProtectedRoute, Toast, Logo, ErrorBoundary
├── context/           AuthContext, AppContext
├── services/          backendAPI.js, aiService.js, socketService.js
├── utils/             apiConfig.js (bridge), validation.js, mockData.js
└── styles/            global.css
```

---

## 🔐 Google OAuth Setup

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create Project → APIs & Services → OAuth Consent Screen → External
3. Credentials → Create OAuth Client ID → Web Application
4. Add `http://localhost:5173` and your production domain to Authorized Origins
5. Copy Client ID → add to `.env` as `VITE_GOOGLE_CLIENT_ID`
6. Backend: implement `GET /api/auth/google` using Passport.js or similar

---

## 🧪 Test Accounts (Mock Mode)

| Email | Password | Role |
|---|---|---|
| `doctor@test.com` | any | Doctor |
| `dr.ahmed@test.com` | any | Doctor |
| `patient@test.com` | any | Patient |
| any other email | any | Patient |

---

## ✅ Pre-Handoff Checklist

- [x] All pages implemented and connected
- [x] Auth flow: login, register, forgot password, reset password
- [x] Google Sign-In UI (mock — needs `VITE_GOOGLE_CLIENT_ID` for real)
- [x] Patient dashboard: appointments, mood, treatment plan, doctors, messages, Q&A, profile
- [x] Doctor dashboard: schedule, patients, session notes, treatment plans, Q&A, profile
- [x] Protected routes with role-based access
- [x] Responsive design (mobile + desktop)
- [x] Error boundaries + toast notifications
- [x] Socket.io ready (connect `VITE_API_BASE_URL`)
- [x] Netlify config ready (`netlify.toml` + `_redirects`)
- [ ] Connect `VITE_API_BASE_URL` to real backend
- [ ] Connect `VITE_GOOGLE_CLIENT_ID` for real Google OAuth
- [ ] Replace mock bridge in `apiConfig.js` with real API calls
