import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import Logo from '@components/shared/Logo'
import { useAuth } from '@context/AuthContext'
import { authBridge } from '@utils/apiConfig'
import { z } from 'zod'

const schema = z.object({
  email: z.string().email('Please enter a valid email address'),
})

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </svg>
)

export default function ForgotPasswordPage() {
  const [sent, setSent]           = useState(false)
  const [sentEmail, setSentEmail] = useState('')
  const [googleLoading, setGoogleLoading] = useState(false)
  const { login } = useAuth()
  const navigate  = useNavigate()

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data) => {
    await authBridge.forgotPassword(data.email)
    setSentEmail(data.email)
    setSent(true)
  }

  const onGoogleLogin = async () => {
    setGoogleLoading(true)
    try {
      const res = await authBridge.loginWithGoogle('patient')
      login(res)
      navigate(res.user?.role === 'doctor' ? '/doctor' : '/patient', { replace: true })
    } catch {
      /* ignore */
    } finally {
      setGoogleLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/"><Logo size={38} /></Link>

        {sent ? (
          <div style={{ textAlign:'center', padding:'2rem 0' }}>
            <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>📧</div>
            <h2 style={{ marginBottom:'.5rem' }}>Check Your Email!</h2>
            <p style={{ color:'var(--muted)', marginBottom:'.5rem', fontSize:'.9rem' }}>
              A password reset link has been sent to:
            </p>
            <p style={{ fontWeight:700, color:'var(--dark)', marginBottom:'1.5rem', fontSize:'.95rem' }}>
              {sentEmail}
            </p>
            <p style={{ color:'var(--muted)', fontSize:'.8rem', marginBottom:'1.5rem' }}>
              Didn't receive it? Check your spam folder or{' '}
              <button
                onClick={() => setSent(false)}
                style={{ background:'none', border:'none', color:'var(--sage)', cursor:'pointer', fontWeight:600, fontSize:'.8rem', padding:0 }}
              >
                try again
              </button>.
            </p>
            <Link to="/login" className="btn btn-dark" style={{ textDecoration:'none' }}>
              Back to Sign In
            </Link>
          </div>
        ) : (
          <>
            <h2>Forgot Your Password?</h2>
            <p className="auth-sub">Enter your email and we'll send you a reset link.</p>

            <button className="google-btn" onClick={onGoogleLogin} disabled={googleLoading}>
              <GoogleIcon />
              {googleLoading ? 'Signing in…' : 'Sign in with Google instead'}
            </button>

            <div className="auth-divider"><span>or reset via email</span></div>

            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="f-group">
                <div className="f-label">Email Address</div>
                <input
                  className={`f-input${errors.email ? ' f-input-err' : ''}`}
                  type="email"
                  placeholder="you@email.com"
                  autoComplete="email"
                  {...register('email')}
                />
                {errors.email && <span className="field-error">{errors.email.message}</span>}
              </div>

              <button type="submit" className="sub-btn" disabled={isSubmitting}>
                {isSubmitting ? 'Sending…' : 'Send Reset Link'}
              </button>
            </form>

            <p className="auth-footer">
              Remembered your password?{' '}
              <Link to="/login" className="auth-link">Sign in</Link>
            </p>
          </>
        )}
      </div>

      <div className="auth-hero">
        <div className="auth-hero-content">
          <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>🔐</div>
          <h3>Your Account Security is Our Priority</h3>
          <p>Your data is fully encrypted and secure. Password recovery is quick and simple.</p>
          <div className="auth-stats">
            {[['256-bit','Encryption'],['24h','Link Expiry'],['100%','Secure']].map(([n,l]) => (
              <div key={l} className="auth-stat"><strong>{n}</strong><span>{l}</span></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
