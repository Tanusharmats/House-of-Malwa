export function Stars({ value, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-0.5 text-haldi ${className}`} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} viewBox="0 0 20 20" className="h-4 w-4" fill={i <= Math.round(value) ? 'currentColor' : 'none'} stroke="currentColor">
          <path d="M10 1.8l2.5 5.3 5.8.7-4.3 4 1.1 5.7L10 14.7l-5.1 2.8 1.1-5.7-4.3-4 5.8-.7z" />
        </svg>
      ))}
    </span>
  )
}

export function Heat({ level }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs uppercase tracking-widest" aria-label={`Heat ${level} of 5`}>
      Heat
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={`h-2 w-2 rounded-full ${i <= level ? 'bg-mirch' : 'bg-ink/15'}`} />
      ))}
    </span>
  )
}

export function Marquee({ items, className = '' }) {
  const row = items.map((t, i) => (
    <span key={i} className="flex items-center gap-8 pr-8">
      <span>{t}</span>
      <span aria-hidden className="text-haldi">✦</span>
    </span>
  ))
  return (
    <div className={`overflow-hidden whitespace-nowrap ${className}`} aria-label={items.join(', ')}>
      <div className="flex w-max animate-marquee" aria-hidden>
        <div className="flex">{row}</div>
        <div className="flex">{row}</div>
      </div>
    </div>
  )
}

export function Button({ as: Comp = 'button', variant = 'dark', className = '', ...props }) {
  const styles = {
    dark: 'bg-ink text-cream hover:bg-mirch',
    light: 'bg-cream text-ink hover:bg-haldi',
    outline: 'border border-ink text-ink hover:bg-ink hover:text-cream',
  }
  return (
    <Comp
      className={`inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold uppercase tracking-wider transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${styles[variant]} ${className}`}
      {...props}
    />
  )
}
