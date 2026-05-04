import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import Logo from '@components/shared/Logo'
import { authBridge } from '@utils/apiConfig'

const schema = z.object({
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Must contain at least one number'),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

function FieldError({ error }) {
  if (!error) return null
  return <span className="field-error">{error.message}</span>
}

function PasswordStrength({ password }) {
  if (!password) return null
  const checks = [
    { label: '8+ characters', ok: password.length >= 8 },
    { label: 'Uppercase letter', ok: /[A-Z]/.test(password) },
    { label: 'Number', ok: /[0-9]/.test(password) },
  ]
  const score = checks.filter(c => c.ok).length
  const colors = ['var(--terra)', 'var(--gold)', 'var(--sage)']
  const labels = ['Weak', 'Fair', 'Strong']

  return (
    <div style={{ marginTop:'.5rem' }}>
      <div style={{ display:'flex', gap:3, marginBottom:'.4rem' }}>
        {[0,1,2].map(i => (
          <div key={i} style={{ flex:1, height:3, borderRadius:99,
            background: i < score ? colors[score-1] : 'var(--bd)', transition:'background .3s' }} />
        ))}
      </div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        {score > 0 && <span style={{ fontSize:'.68rem', color:colors[score-1], fontWeight:700 }}>{labels[score-1]}</span>}
        <div style={{ display:'flex', gap:'.6rem', marginLeft:'auto' }}>
          {checks.map(c => (
            <span key={c.label} style={{ fontSize:'.65rem', color: c.ok ? 'var(--sage)' : 'var(--muted)' }}>
              {c.ok ? '✓' : '○'} {c.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function ResetPasswordPage() {
  const { token } = useParams()
  const navigate  = useNavigate()
  const [done, setDone]   = useState(false)
  const [showPw, setShowPw] = useState(false)

  const { register, handleSubmit, watch, formState: { errors, isSubmitting }, setError } = useForm({
    resolver: zodResolver(schema),
  })
  const pwValue = watch('password', '')

  const onSubmit = async ({ password }) => {
    try {
      await authBridge.resetPassword(token, password)
      setDone(true)
    } catch (err) {
      setError('root', { message: err.message || 'Reset failed. The link may have expired.' })
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/"><Logo size={38} /></Link>

        {done ? (
          <div style={{ textAlign:'center', padding:'2rem 0' }}>
            <div style={{ fontSize:'3.5rem', marginBottom:'1rem' }}>🔓</div>
            <h2 style={{ marginBottom:'.5rem' }}>Password Reset!</h2>
            <p style={{ color:'var(--muted)', marginBottom:'1.5rem', fontSize:'.88rem', lineHeight:1.6 }}>
              Your password has been updated successfully.<br />
              You can now sign in with your new password.
            </p>
            <Link to="/login" className="sub-btn"
              style={{ textDecoration:'none', display:'block', textAlign:'center' }}>
              Sign In Now →
            </Link>
          </div>
        ) : (
          <>
            <h2>Set New Password</h2>
            <p className="auth-sub">Choose a strong password for your account.</p>

            {!token && (
              <div className="api-error" style={{ marginBottom:'1rem' }}>
                ⚠️ Invalid or missing reset token. Please request a new reset link.
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="f-group">
                <div className="f-label">New Password</div>
                <div style={{ position:'relative' }}>
                  <input
                    className={`f-input${errors.password ? ' f-input-err' : ''}`}
                    type={showPw ? 'text' : 'password'}
                    placeholder="Min 8 chars, 1 uppercase, 1 number"
                    style={{ paddingRight:'2.5rem', width:'100%' }}
                    {...register('password')}
                  />
                  <button type="button" onClick={() => setShowPw(s => !s)}
                    style={{ position:'absolute', right:'.7rem', top:'50%', transform:'translateY(-50%)',
                      background:'none', border:'none', cursor:'pointer', fontSize:'.8rem', color:'var(--muted)' }}>
                    {showPw ? '🙈' : '👁️'}
                  </button>
                </div>
                <FieldError error={errors.password} />
                <PasswordStrength password={pwValue} />
              </div>

              <div className="f-group">
                <div className="f-label">Confirm New Password</div>
                <input
                  className={`f-input${errors.confirmPassword ? ' f-input-err' : ''}`}
                  type={showPw ? 'text' : 'password'}
                  placeholder="Repeat your new password"
                  {...register('confirmPassword')}
                />
                <FieldError error={errors.confirmPassword} />
              </div>

              {errors.root && <div className="api-error">{errors.root.message}</div>}

              <button type="submit" className="sub-btn" disabled={isSubmitting || !token}>
                {isSubmitting ? 'Updating password…' : 'Reset Password →'}
              </button>
            </form>

            <p className="auth-footer">
              Remember your password?{' '}
              <Link to="/login" className="auth-link">Sign in</Link>
            </p>
          </>
        )}
      </div>

      <div className="auth-hero">
        <div className="auth-hero-content">
          <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>🔐</div>
          <h3>Secure Password Reset</h3>
          <p>Your account security is our top priority. Reset links expire after 24 hours for your protection.</p>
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
