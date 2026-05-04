
import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authBridge } from '@utils/apiConfig'
import { socketService } from '@services/socketService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]           = useState(null)
  const [token, setToken]         = useState(() => localStorage.getItem('mc_token'))
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const verify = async () => {
      const saved = localStorage.getItem('mc_token')
      if (!saved) { setIsLoading(false); return }
      try {
        const data = await authBridge.getMe()
        setUser(data.user ?? data)
        setToken(saved)
      } catch {
        localStorage.removeItem('mc_token')
        localStorage.removeItem('mc_user')
        setToken(null)
      } finally {
        setIsLoading(false)
      }
    }
    verify()
  }, [])

  const login = useCallback((authData) => {
    const { token: newToken, user: newUser } = authData
    localStorage.setItem('mc_token', newToken)
    localStorage.setItem('mc_user', JSON.stringify(newUser))
    setToken(newToken)
    setUser(newUser)
  }, [])

  const logout = useCallback(async () => {
    try { await authBridge.logout() } catch { /* ignore */ }
    socketService.disconnect()
    localStorage.removeItem('mc_token')
    localStorage.removeItem('mc_user')
    setToken(null)
    setUser(null)
  }, [])

  const updateUser = useCallback((updates) => {
    setUser((prev) => {
      const updated = { ...prev, ...updates }
      localStorage.setItem('mc_user', JSON.stringify(updated))
      return updated
    })
  }, [])

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
