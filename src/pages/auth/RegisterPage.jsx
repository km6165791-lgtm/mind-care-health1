
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import Logo from '@components/shared/Logo'
import { useAuth } from '@context/AuthContext'
import { authBridge } from '@utils/apiConfig'
import { registerPatientSchema, registerDoctorSchema } from '@utils/validation'

function FieldError({ error }) {
  if (!error) return null
  return <span className="field-error">{error.message}</span>
}

function PatientForm({ onSuccess }) {
  const { login } = useAuth()
  const { register, handleSubmit, formState: { errors, isSubmitting }, setError } = useForm({
    resolver: zodResolver(registerPatientSchema),
  })
  const onSubmit = async (data) => {
    try {
      const res = await authBridge.register({ ...data, role: 'patient' })
      login(res); onSuccess('patient')
    } catch (err) { setError('root', { message: err.message || 'Registration failed. Please try again.' }) }
  }
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="f-group">
        <div className="f-label">Full Name</div>
        <input className={`f-input${errors.name?' f-input-err':''}`} placeholder="Your full name" {...register('name')} />
        <FieldError error={errors.name} />
      </div>
      <div className="f-group">
        <div className="f-label">Email Address</div>
        <input className={`f-input${errors.email?' f-input-err':''}`} type="email" placeholder="you@email.com" {...register('email')} />
        <FieldError error={errors.email} />
      </div>
      <div className="f-group">
        <div className="f-label">Password</div>
        <input className={`f-input${errors.password?' f-input-err':''}`} type="password" placeholder="Min 8 characters, 1 uppercase, 1 number" {...register('password')} />
        <FieldError error={errors.password} />
      </div>
      <div className="f-group">
        <div className="f-label">Confirm Password</div>
        <input className={`f-input${errors.confirmPassword?' f-input-err':''}`} type="password" placeholder="Repeat password" {...register('confirmPassword')} />
        <FieldError error={errors.confirmPassword} />
      </div>
      {errors.root && <div className="api-error">{errors.root.message}</div>}
      <button type="submit" className="sub-btn" disabled={isSubmitting}>
        {isSubmitting ? 'Creating account…' : 'Create Patient Account →'}
      </button>
    </form>
  )
}

function DoctorForm({ onSuccess }) {
  const { login } = useAuth()
  const { register, handleSubmit, formState: { errors, isSubmitting }, setError } = useForm({
    resolver: zodResolver(registerDoctorSchema),
  })
  const onSubmit = async (data) => {
    try {
      const res = await authBridge.register({ ...data, role: 'doctor' })
      login(res); onSuccess('doctor')
    } catch (err) { setError('root', { message: err.message || 'Registration failed. Please try again.' }) }
  }
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="f-group">
        <div className="f-label">Full Name</div>
        <input className={`f-input${errors.name?' f-input-err':''}`} placeholder="Dr. Full Name" {...register('name')} />
        <FieldError error={errors.name} />
      </div>
      <div className="f-group">
        <div className="f-label">Email Address</div>
        <input className={`f-input${errors.email?' f-input-err':''}`} type="email" placeholder="doctor@clinic.com" {...register('email')} />
        <FieldError error={errors.email} />
      </div>
      <div className="f-group">
        <div className="f-label">Specialization</div>
        <select className={`f-input${errors.specialization?' f-input-err':''}`} {...register('specialization')}>
          <option value="">Select specialization</option>
          <option>Clinical Psychology</option>
          <option>Psychiatry</option>
          <option>CBT Therapy</option>
          <option>Counseling</option>
          <option>Trauma Therapy</option>
        </select>
        <FieldError error={errors.specialization} />
      </div>
      <div className="f-group">
        <div className="f-label">Medical License #</div>
        <input className={`f-input${errors.licenseNumber?' f-input-err':''}`} placeholder="License number" {...register('licenseNumber')} />
        <FieldError error={errors.licenseNumber} />
      </div>
      <div className="f-group">
        <div className="f-label">Password</div>
        <input className={`f-input${errors.password?' f-input-err':''}`} type="password" placeholder="Min 8 characters" {...register('password')} />
        <FieldError error={errors.password} />
      </div>
      <div className="f-group">
        <div className="f-label">Confirm Password</div>
        <input className={`f-input${errors.confirmPassword?' f-input-err':''}`} type="password" placeholder="Repeat password" {...register('confirmPassword')} />
        <FieldError error={errors.confirmPassword} />
      </div>
      {errors.root && <div className="api-error">{errors.root.message}</div>}
      <button type="submit" className="sub-btn" disabled={isSubmitting}>
        {isSubmitting ? 'Registering…' : 'Register as Doctor →'}
      </button>
    </form>
  )
}

export default function RegisterPage() {
  const [tab, setTab]     = useState('patient')
  const [loading, setLoading] = useState(false)
  const { login }         = useAuth()
  const navigate          = useNavigate()

  const onSuccess = (role) => {
    navigate(role === 'doctor' ? '/doctor' : '/patient', { replace: true })
  }

  const onGoogleSignup = async () => {
    setLoading(true)
    try {
      const role = tab === 'doctor' ? 'doctor' : 'patient'
      const res = await authBridge.loginWithGoogle(role)
      login(res)
      navigate(res.user?.role === 'doctor' ? '/doctor' : '/patient', { replace: true })
    } catch {
      /* ignore */
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/"><Logo size={38} /></Link>

        <h2>Create Your Account</h2>
        <p className="auth-sub">Free forever. No credit card required.</p>

        {/* Google */}
        <button className="google-btn" onClick={onGoogleSignup} disabled={loading}>
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Continue with Google
        </button>

        <div className="auth-divider"><span>or</span></div>

        <div className="tabs" style={{ marginBottom:'1.4rem' }}>
          <button className={`tab${tab==='patient'?' on':''}`} onClick={() => setTab('patient')}>Patient</button>
          <button className={`tab${tab==='doctor'?' on':''}`}  onClick={() => setTab('doctor')}>Doctor</button>
        </div>

        {tab === 'patient' ? <PatientForm onSuccess={onSuccess} /> : <DoctorForm onSuccess={onSuccess} />}

        <p className="auth-footer">
          Already have an account?{' '}
          <Link to="/login" className="auth-link">Sign in</Link>
        </p>
      </div>

      <div className="auth-hero">
        <div className="auth-hero-content">
          <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>💙</div>
          <h3>Join 12,000+ people on their healing journey</h3>
          <p>Licensed therapists, AI support, mood tracking — everything you need in one secure space.</p>
          <div className="auth-stats">
            {[['Free','to start'],['24/7','AI Support'],['100%','Confidential']].map(([n,l]) => (
              <div key={l} className="auth-stat"><strong>{n}</strong><span>{l}</span></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
