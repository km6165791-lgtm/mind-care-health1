import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '@context/AuthContext'
import { authBridge, patientBridge } from '@utils/apiConfig'
import {
  loginSchema,
  registerPatientSchema,
  registerDoctorSchema,
  bookingSchema,
} from '@utils/validation'

function FieldError({ error }) {
  if (!error) return null
  return <span className="field-error">{error.message}</span>
}

function SuccessMessage({ msg, onClose }) {
  return (
    <div className="suc">
      <div className="suc-ic">✅</div>
      <h3>All done!</h3>
      <p>{msg}</p>
      <button className="sub-btn" onClick={onClose}>Continue</button>
    </div>
  )
}

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </svg>
)

// ── Register Modal ────────────────────────────────────────
function RegisterModal({ onSuccess, onClose }) {
  const [tab, setTab]         = useState('patient')
  const [googleLoading, setGoogleLoading] = useState(false)
  const { login }             = useAuth()
  const navigate              = useNavigate()

  const patientForm = useForm({ resolver: zodResolver(registerPatientSchema) })
  const doctorForm  = useForm({ resolver: zodResolver(registerDoctorSchema) })

  const onGoogleSignup = async () => {
    setGoogleLoading(true)
    try {
      const role = tab === 'doctor' ? 'doctor' : 'patient'
      const res = await authBridge.loginWithGoogle(role)
      login(res)
      onClose()
      navigate(res.user?.role === 'doctor' ? '/doctor' : '/patient', { replace: true })
    } catch { /* ignore */ }
    finally { setGoogleLoading(false) }
  }

  const onRegisterPatient = async (data) => {
    try {
      const res = await authBridge.register({ ...data, role: 'patient' })
      login(res)
      onClose()
      navigate('/patient', { replace: true })
    } catch (err) {
      patientForm.setError('root', { message: err.message || 'Registration failed. Please try again.' })
    }
  }

  const onRegisterDoctor = async (data) => {
    try {
      const res = await authBridge.register({ ...data, role: 'doctor' })
      login(res)
      onClose()
      navigate('/doctor', { replace: true })
    } catch (err) {
      doctorForm.setError('root', { message: err.message || 'Registration failed. Please try again.' })
    }
  }

  return (
    <>
      <h3>Create Account</h3>
      <p>Your healing journey starts here</p>

      {/* Google Sign-Up */}
      <button className="google-btn" onClick={onGoogleSignup} disabled={googleLoading} style={{ marginTop:'.75rem' }}>
        <GoogleIcon />
        {googleLoading ? 'Connecting…' : 'Continue with Google'}
      </button>
      <div className="auth-divider"><span>or</span></div>

      <div className="tabs">
        <button className={`tab${tab === 'patient' ? ' on' : ''}`} onClick={() => setTab('patient')}>Patient</button>
        <button className={`tab${tab === 'doctor'  ? ' on' : ''}`} onClick={() => setTab('doctor')}>Doctor</button>
      </div>

      {tab === 'patient' && (
        <form onSubmit={patientForm.handleSubmit(onRegisterPatient)}>
          <div className="f-group">
            <div className="f-label">Full Name</div>
            <input className={`f-input${patientForm.formState.errors.name?' f-input-err':''}`} placeholder="Your full name" {...patientForm.register('name')} />
            <FieldError error={patientForm.formState.errors.name} />
          </div>
          <div className="f-group">
            <div className="f-label">Email</div>
            <input className={`f-input${patientForm.formState.errors.email?' f-input-err':''}`} type="email" placeholder="you@email.com" {...patientForm.register('email')} />
            <FieldError error={patientForm.formState.errors.email} />
          </div>
          <div className="f-group">
            <div className="f-label">Password</div>
            <input className={`f-input${patientForm.formState.errors.password?' f-input-err':''}`} type="password" placeholder="Min 8 chars, 1 uppercase, 1 number" {...patientForm.register('password')} />
            <FieldError error={patientForm.formState.errors.password} />
          </div>
          <div className="f-group">
            <div className="f-label">Confirm Password</div>
            <input className={`f-input${patientForm.formState.errors.confirmPassword?' f-input-err':''}`} type="password" placeholder="Repeat password" {...patientForm.register('confirmPassword')} />
            <FieldError error={patientForm.formState.errors.confirmPassword} />
          </div>
          {patientForm.formState.errors.root && <div className="api-error">{patientForm.formState.errors.root.message}</div>}
          <button type="submit" className="sub-btn" disabled={patientForm.formState.isSubmitting}>
            {patientForm.formState.isSubmitting ? 'Creating account…' : 'Create Patient Account'}
          </button>
        </form>
      )}

      {tab === 'doctor' && (
        <form onSubmit={doctorForm.handleSubmit(onRegisterDoctor)}>
          <div className="f-group">
            <div className="f-label">Full Name</div>
            <input className={`f-input${doctorForm.formState.errors.name?' f-input-err':''}`} placeholder="Dr. Full Name" {...doctorForm.register('name')} />
            <FieldError error={doctorForm.formState.errors.name} />
          </div>
          <div className="f-group">
            <div className="f-label">Email</div>
            <input className={`f-input${doctorForm.formState.errors.email?' f-input-err':''}`} type="email" placeholder="doctor@clinic.com" {...doctorForm.register('email')} />
            <FieldError error={doctorForm.formState.errors.email} />
          </div>
          <div className="f-group">
            <div className="f-label">Specialization</div>
            <select className={`f-input${doctorForm.formState.errors.specialization?' f-input-err':''}`} {...doctorForm.register('specialization')}>
              <option value="">Select specialization</option>
              <option>Clinical Psychology</option>
              <option>Psychiatry</option>
              <option>CBT Therapy</option>
              <option>Counseling</option>
              <option>Trauma Therapy</option>
            </select>
            <FieldError error={doctorForm.formState.errors.specialization} />
          </div>
          <div className="f-group">
            <div className="f-label">License Number</div>
            <input className={`f-input${doctorForm.formState.errors.licenseNumber?' f-input-err':''}`} placeholder="Medical license #" {...doctorForm.register('licenseNumber')} />
            <FieldError error={doctorForm.formState.errors.licenseNumber} />
          </div>
          <div className="f-group">
            <div className="f-label">Password</div>
            <input className={`f-input${doctorForm.formState.errors.password?' f-input-err':''}`} type="password" placeholder="Min 8 characters" {...doctorForm.register('password')} />
            <FieldError error={doctorForm.formState.errors.password} />
          </div>
          <div className="f-group">
            <div className="f-label">Confirm Password</div>
            <input className={`f-input${doctorForm.formState.errors.confirmPassword?' f-input-err':''}`} type="password" placeholder="Repeat password" {...doctorForm.register('confirmPassword')} />
            <FieldError error={doctorForm.formState.errors.confirmPassword} />
          </div>
          {doctorForm.formState.errors.root && <div className="api-error">{doctorForm.formState.errors.root.message}</div>}
          <button type="submit" className="sub-btn" disabled={doctorForm.formState.isSubmitting}>
            {doctorForm.formState.isSubmitting ? 'Registering…' : 'Register as Doctor'}
          </button>
        </form>
      )}
    </>
  )
}

// ── Login Modal ────────────────────────────────────────────
function LoginModal({ onClose }) {
  const [tab, setTab]         = useState('patient')
  const [googleLoading, setGoogleLoading] = useState(false)
  const { login }             = useAuth()
  const navigate              = useNavigate()
  const { register, handleSubmit, formState: { errors, isSubmitting }, setError } = useForm({
    resolver: zodResolver(loginSchema),
  })

  const onLogin = async (data) => {
    try {
      const res = await authBridge.login(data)
      login(res)
      onClose()
      navigate(res.user?.role === 'doctor' ? '/doctor' : '/patient', { replace: true })
    } catch (err) {
      setError('root', { message: err.message || 'Invalid email or password' })
    }
  }

  const onGoogleLogin = async () => {
    setGoogleLoading(true)
    try {
      const role = tab === 'doctor' ? 'doctor' : 'patient'
      const res = await authBridge.loginWithGoogle(role)
      login(res)
      onClose()
      navigate(res.user?.role === 'doctor' ? '/doctor' : '/patient', { replace: true })
    } catch { /* ignore */ }
    finally { setGoogleLoading(false) }
  }

  return (
    <>
      <h3>Welcome Back</h3>
      <p>Sign in to continue your journey</p>

      {/* Google Sign-In */}
      <button className="google-btn" onClick={onGoogleLogin} disabled={googleLoading} style={{ marginTop:'.75rem' }}>
        <GoogleIcon />
        {googleLoading ? 'Connecting…' : 'Continue with Google'}
      </button>
      <div className="auth-divider"><span>or</span></div>

      <div className="tabs">
        <button className={`tab${tab === 'patient' ? ' on' : ''}`} onClick={() => setTab('patient')}>Patient</button>
        <button className={`tab${tab === 'doctor'  ? ' on' : ''}`} onClick={() => setTab('doctor')}>Doctor</button>
      </div>

      <form onSubmit={handleSubmit(onLogin)}>
        <div className="f-group">
          <div className="f-label">Email</div>
          <input className={`f-input${errors.email?' f-input-err':''}`} type="email" placeholder="you@email.com" autoComplete="email" {...register('email')} />
          <FieldError error={errors.email} />
        </div>
        <div className="f-group">
          <div className="f-label">Password</div>
          <input className={`f-input${errors.password?' f-input-err':''}`} type="password" placeholder="Your password" autoComplete="current-password" {...register('password')} />
          <FieldError error={errors.password} />
        </div>
        <div style={{ textAlign:'left', marginBottom:'.85rem' }}>
          <Link to="/forgot-password" onClick={onClose} className="auth-link" style={{ fontSize:'.75rem' }}>
            Forgot password?
          </Link>
        </div>
        {errors.root && <div className="api-error">{errors.root.message}</div>}
        <button type="submit" className="sub-btn" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in…' : `Sign in as ${tab === 'doctor' ? 'Doctor' : 'Patient'}`}
        </button>
      </form>
    </>
  )
}

// ── Book Session ───────────────────────────────────────────
function BookModal({ onSuccess }) {
  const { register, handleSubmit, formState: { errors, isSubmitting }, setError } = useForm({
    resolver: zodResolver(bookingSchema),
    defaultValues: { sessionType: 'video' },
  })
  const today = new Date().toISOString().split('T')[0]

  const onBook = async (data) => {
    try {
      await patientBridge.bookAppointment(data)
      onSuccess('Session booked! Confirmation will be sent to your email.')
    } catch (err) {
      setError('root', { message: err.message || 'Booking failed. Please try again.' })
    }
  }

  return (
    <>
      <h3>Book a Session 📅</h3>
      <p>Schedule your appointment in seconds</p>
      <form onSubmit={handleSubmit(onBook)}>
        <div className="f-group">
          <div className="f-label">Doctor</div>
          <select className={`f-input${errors.doctorId?' f-input-err':''}`} {...register('doctorId')}>
            <option value="">Select a doctor</option>
            <option value="dr1">Dr. Sarah Ahmed – Clinical Psychologist</option>
            <option value="dr2">Dr. Omar Hassan – CBT Therapist</option>
            <option value="dr3">Dr. Layla Nour – Psychiatrist</option>
            <option value="dr4">Dr. Karim Youssef – Anxiety & Depression</option>
          </select>
          <FieldError error={errors.doctorId} />
        </div>
        <div className="f-group">
          <div className="f-label">Session Type</div>
          <select className="f-input" {...register('sessionType')}>
            <option value="video">Video Call</option>
            <option value="voice">Voice Call</option>
            <option value="in-person">In-Person</option>
            <option value="chat">Chat</option>
          </select>
        </div>
        <div className="f-group">
          <div className="f-label">Date</div>
          <input className={`f-input${errors.date?' f-input-err':''}`} type="date" min={today} {...register('date')} />
          <FieldError error={errors.date} />
        </div>
        <div className="f-group">
          <div className="f-label">Preferred Time</div>
          <select className={`f-input${errors.time?' f-input-err':''}`} {...register('time')}>
            <option value="">Select time</option>
            <option value="09:00">9:00 AM</option>
            <option value="11:00">11:00 AM</option>
            <option value="14:00">2:00 PM</option>
            <option value="16:00">4:00 PM</option>
            <option value="19:00">7:00 PM</option>
          </select>
          <FieldError error={errors.time} />
        </div>
        <div className="f-group">
          <div className="f-label">Notes (optional)</div>
          <textarea className="f-input" placeholder="Any notes for your doctor? (optional)" {...register('notes')} />
        </div>
        {errors.root && <div className="api-error">{errors.root.message}</div>}
        <button type="submit" className="sub-btn" disabled={isSubmitting}>
          {isSubmitting ? 'Booking…' : 'Confirm Booking'}
        </button>
      </form>
    </>
  )
}

export default function Modal({ type, onClose }) {
  const [success, setSuccess] = useState(null)

  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <button className="modal-close" onClick={onClose}>✕</button>
        {success ? (
          <SuccessMessage msg={success} onClose={onClose} />
        ) : (
          <>
            {type === 'register' && <RegisterModal onSuccess={setSuccess} onClose={onClose} />}
            {type === 'login'    && <LoginModal    onClose={onClose} />}
            {type === 'book'     && <BookModal     onSuccess={setSuccess} />}
          </>
        )}
      </div>
    </div>
  )
}
