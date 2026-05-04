export default function LoadingSpinner({ size = 'md', text = '' }) {
  const sz = { sm: 20, md: 32, lg: 48 }[size] || 32
  return (
    <div className="spinner-wrap">
      <div
        className="spinner"
        style={{ width: sz, height: sz, borderWidth: size === 'sm' ? 2 : 3 }}
      />
      {text && <span className="spinner-text">{text}</span>}
    </div>
  )
}
