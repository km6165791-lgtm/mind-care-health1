/**
 * App.jsx — Root Router
 *
 * Routes:
 *   /              → SplashPage         (صفحة الترحيب الخارجية)
 *   /home          → LandingPage        (الصفحة الرئيسية)
 *   /login         → LoginPage
 *   /register      → RegisterPage
 *   /forgot-password → ForgotPasswordPage
 *   /patient/*     → PatientDashboard   (protected)
 *   /doctor/*      → DoctorDashboard    (protected)
 *   *              → NotFound
 */

import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '@context/AuthContext'
import { useApp } from '@context/AppContext'

import SplashPage         from '@pages/SplashPage'
import LandingPage        from '@pages/LandingPage'
import LoginPage          from '@pages/auth/LoginPage'
import RegisterPage       from '@pages/auth/RegisterPage'
import ForgotPasswordPage from '@pages/ForgotPasswordPage'
import ResetPasswordPage  from '@pages/auth/ResetPasswordPage'
import PatientDashboard   from '@pages/patient/PatientDashboard'
import DoctorDashboard    from '@pages/doctor/DoctorDashboard'
import ProtectedRoute     from '@components/shared/ProtectedRoute'
import Toast              from '@components/shared/Toast'
import ErrorBoundary      from '@components/shared/ErrorBoundary'

function PublicRoute({ children }) {
  const { user, isLoading } = useAuth()
  if (isLoading) return <div className="auth-loading"><div className="auth-spinner" /></div>
  if (user) return <Navigate to={user.role === 'doctor' ? '/doctor' : '/patient'} replace />
  return children
}

function NotFound() {
  return (
    <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:'1rem', background:'var(--cream)' }}>
      <div style={{ fontSize:'4rem' }}>🧭</div>
      <h2 style={{ fontFamily:'Fraunces,serif', fontSize:'2rem', color:'var(--dark)' }}>Page Not Found</h2>
      <p style={{ color:'var(--muted)' }}>The page you're looking for doesn't exist.</p>
      <a href="/" className="btn btn-dark">← Back to Home</a>
    </div>
  )
}

export default function App() {
  const { toast } = useApp()

  return (
    <ErrorBoundary>
      <div className="app-root">
        <Routes>
          {/* Splash — Splash Page */}
          <Route path="/" element={<SplashPage />} />

          {/* Landing — Landing Page */}
          <Route path="/home" element={<LandingPage />} />

          {/* Auth */}
          <Route path="/login"    element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

          {/* Protected */}
          <Route path="/patient/*" element={
            <ProtectedRoute role="patient"><PatientDashboard /></ProtectedRoute>
          } />
          <Route path="/doctor/*" element={
            <ProtectedRoute role="doctor"><DoctorDashboard /></ProtectedRoute>
          } />

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>

        <Toast />
      </div>
    </ErrorBoundary>
  )
}
