export default function Logo({ size = 32, showText = true, textColor = 'var(--dark)', accentColor = 'var(--sage)' }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap: showText ? 10 : 0 }}>
      {/* SVG Logo Mark */}
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Background rounded square */}
        <rect width="40" height="40" rx="11" fill="url(#logoGrad)" />
        
        {/* Brain / mind shape - stylized M with neural nodes */}
        {/* Top arch left */}
        <path d="M8 22 C8 14 14 10 20 13 C26 10 32 14 32 22" 
              stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.9"/>
        
        {/* Left lobe */}
        <path d="M8 22 C6 27 9 31 13 30 C15 29 15 26 14 24" 
              stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.9"/>
        
        {/* Right lobe */}
        <path d="M32 22 C34 27 31 31 27 30 C25 29 25 26 26 24" 
              stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.9"/>
        
        {/* Center divider */}
        <path d="M20 13 L20 28" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.7"/>
        
        {/* Neural dots */}
        <circle cx="12" cy="18" r="2" fill="white" opacity="0.85"/>
        <circle cx="28" cy="18" r="2" fill="white" opacity="0.85"/>
        <circle cx="20" cy="24" r="2" fill="white" opacity="0.85"/>
        
        {/* Connection lines */}
        <line x1="12" y1="18" x2="20" y2="24" stroke="white" strokeWidth="1.2" opacity="0.5"/>
        <line x1="28" y1="18" x2="20" y2="24" stroke="white" strokeWidth="1.2" opacity="0.5"/>
        
        {/* Pulse dot - green indicator */}
        <circle cx="30" cy="11" r="4" fill="#4ade80"/>
        <circle cx="30" cy="11" r="2.5" fill="white" opacity="0.9"/>

        <defs>
          <linearGradient id="logoGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4a7c59"/>
            <stop offset="100%" stopColor="#2d5a3d"/>
          </linearGradient>
        </defs>
      </svg>

      {/* Text */}
      {showText && (
        <span style={{
          fontFamily: "'Fraunces', serif",
          fontSize: size * 0.38,
          fontWeight: 700,
          color: textColor,
          letterSpacing: '-0.02em',
          lineHeight: 1,
        }}>
          Mind<span style={{ color: accentColor }}>Care</span>
        </span>
      )}
    </div>
  )
}
