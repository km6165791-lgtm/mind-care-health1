

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import Logo from '@components/shared/Logo'
import { useAuth } from '@context/AuthContext'
import { authBridge } from '@utils/apiConfig'
import { loginSchema } from '@utils/validation'

function FieldError({ error }) {
  if (!error) return null
  return <span className="field-error">{error.message}</span>
}

export default function LoginPage() {
  const [tab, setTab]   = useState('patient')
  const { login }       = useAuth()
  const navigate        = useNavigate()
  const location        = useLocation()
  const from            = location.state?.from?.pathname || null

  const { register, handleSubmit, formState: { errors, isSubmitting }, setError } = useForm({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data) => {
    try {
      const res = await authBridge.login(data)
      login(res)
      const dest = from || (res.user?.role === 'doctor' ? '/doctor' : '/patient')
      navigate(dest, { replace: true })
    } catch (err) {
      setError('root', { message: err.message || 'Invalid email or password. Please try again.' })
    }
  }

  const onGoogleLogin = async () => {
    try {
      const role = tab === 'doctor' ? 'doctor' : 'patient'
      const res = await authBridge.loginWithGoogle(role)
      login(res)
      const dest = from || (res.user?.role === 'doctor' ? '/doctor' : '/patient')
      navigate(dest, { replace: true })
    } catch (err) {
      setError('root', { message: 'Google sign-in is not available at this time.' })
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/"><Logo size={38} /></Link>

        <h2>Welcome Back</h2>
        <p className="auth-sub">Sign in to continue your journey</p>

        {/* Google Login */}
        <button className="google-btn" onClick={onGoogleLogin}>
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Continue with Google
        </button>

        <div className="auth-divider"><span>or</span></div>

        {/* Tabs */}
        <div className="tabs" style={{ marginBottom:'1.4rem' }}>
          <button className={`tab${tab==='patient'?' on':''}`} onClick={() => setTab('patient')}>Patient</button>
          <button className={`tab${tab==='doctor'?' on':''}`}  onClick={() => setTab('doctor')}>Doctor</button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="f-group">
            <div className="f-label">Email Address</div>
            <input className={`f-input${errors.email?' f-input-err':''}`} type="email" placeholder="you@email.com" autoComplete="email" {...register('email')} />
            <FieldError error={errors.email} />
          </div>
          <div className="f-group">
            <div className="f-label">Password</div>
            <input className={`f-input${errors.password?' f-input-err':''}`} type="password" placeholder="Password" autoComplete="current-password" {...register('password')} />
            <FieldError error={errors.password} />
          </div>

          <div style={{ textAlign:'left', marginBottom:'.85rem' }}>
            <Link to="/forgot-password" className="auth-link" style={{ fontSize:'.75rem' }}>
              Forgot password?
            </Link>
          </div>

          {errors.root && <div className="api-error">{errors.root.message}</div>}

          <button type="submit" className="sub-btn" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in…' : `Sign in as ${tab==='doctor'?'Doctor':'Patient'}`}
          </button>
        </form>

        <p className="auth-footer">
          Don't have an account?{' '}
          <Link to="/register" className="auth-link">Create a free account</Link>
        </p>
      </div>

      <div className="auth-hero">
        <div className="auth-hero-content">
          <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>🧠</div>
          <h3>Your mind deserves real care</h3>
          <p>Connect with certified therapists and get continuous support in a safe, compassionate space.</p>
          <div className="auth-stats">
            {[['12K+','Active Patients'],['350+','Certified Doctors'],['98%','Satisfaction Rate']].map(([n,l]) => (
              <div key={l} className="auth-stat"><strong>{n}</strong><span>{l}</span></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
