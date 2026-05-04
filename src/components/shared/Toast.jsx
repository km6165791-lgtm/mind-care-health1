import { useApp } from '@context/AppContext'

export default function Toast() {
  const { toast } = useApp()
  if (!toast) return null

  const icons = { success: '✅', error: '❌', info: 'ℹ️' }

  return (
    <div className={`toast toast-${toast.type ?? 'success'}`}>
      <span className="toast-icon">{icons[toast.type] ?? icons.success}</span>
      {toast.message}
    </div>
  )
}
