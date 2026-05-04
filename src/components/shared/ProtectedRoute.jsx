import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@context/AuthContext'

export default function ProtectedRoute({ children, role }) {
  const { user, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="auth-loading">
        <div className="auth-spinner" />
      </div>
    )
  }

  if (!user) {
    
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (role && user.role !== role) {
    
    return <Navigate to={user.role === 'doctor' ? '/doctor' : '/patient'} replace />
  }

  return children
}
