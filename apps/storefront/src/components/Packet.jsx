// Illustrated sev pouch, drawn in SVG so the demo needs no product photos.
export default function Packet({ product, size, className = '' }) {
  const { colour, accent, name } = product
  const [first, ...rest] = name.split(' ')
  const id = product.slug
  return (
    <svg viewBox="0 0 200 260" className={className} role="img" aria-label={`${name} pack`}>
      <defs>
        <linearGradient id={`sheen-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".0" />
          <stop offset=".45" stopColor="#fff" stopOpacity=".22" />
          <stop offset=".6" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <pattern id={`sev-${id}`} width="18" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)">
          <path d="M0 5 Q4.5 1 9 5 T18 5" fill="none" stroke={accent} strokeOpacity=".18" strokeWidth="1.4" />
        </pattern>
      </defs>
      <path d="M30 22 Q100 10 170 22 L182 240 Q100 254 18 240 Z" fill={colour} />
      <path d="M30 22 Q100 10 170 22 L182 240 Q100 254 18 240 Z" fill={`url(#sev-${id})`} />
      <path d="M30 22 Q100 10 170 22 L172 40 Q100 30 28 40 Z" fill={accent} opacity=".15" />
      {Array.from({ length: 14 }).map((_, i) => (
        <line key={i} x1={36 + i * 9.5} y1="20" x2={36 + i * 9.5} y2="36" stroke={accent} strokeOpacity=".25" />
      ))}
      <circle cx="100" cy="94" r="40" fill="none" stroke={accent} strokeWidth="1.5" />
      <text x="100" y="86" textAnchor="middle" fontFamily="Fraunces, Georgia, serif" fontSize="8" letterSpacing="2.5" fill={accent}>HOUSE OF</text>
      <text x="100" y="106" textAnchor="middle" fontFamily="Fraunces, Georgia, serif" fontSize="20" fontStyle="italic" fill={accent}>Malwa</text>
      <text x="100" y="160" textAnchor="middle" fontFamily="Fraunces, Georgia, serif" fontSize="24" fontWeight="600" fill={accent}>{first}</text>
      <text x="100" y="186" textAnchor="middle" fontFamily="Fraunces, Georgia, serif" fontSize="17" fill={accent}>{rest.join(' ')}</text>
      <rect x="62" y="206" width="76" height="20" rx="10" fill={accent} />
      <text x="100" y="220" textAnchor="middle" fontFamily="Inter Variable, sans-serif" fontSize="10" fontWeight="700" letterSpacing="1" fill={colour}>
        {size || product.variants[0].label}
      </text>
      <path d="M30 22 Q100 10 170 22 L182 240 Q100 254 18 240 Z" fill={`url(#sheen-${id})`} />
    </svg>
  )
}
