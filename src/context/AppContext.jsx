import { createContext, useContext, useState, useCallback } from 'react'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [toast, setToast]   = useState(null)   
  const [modal, setModal]   = useState(null)   

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }, [])

  const openModal  = useCallback((id) => setModal(id), [])
  const closeModal = useCallback(() => setModal(null), [])

  return (
    <AppContext.Provider value={{ toast, modal, showToast, openModal, closeModal }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>')
  return ctx
}
