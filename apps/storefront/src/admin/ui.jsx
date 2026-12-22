export const cx = (...a) => a.filter(Boolean).join(' ')

export function Card({ title, action, children, className = '' }) {
  return (
    <section className={cx('rounded-2xl bg-white p-5 ring-1 ring-ink/10', className)}>
      {(title || action) && (
        <header className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="text-sm font-semibold">{title}</h2>}
          {action}
        </header>
      )}
      {children}
    </section>
  )
}

export function PageHead({ title, sub, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl md:text-4xl">{title}</h1>
        {sub && <p className="mt-1 text-sm text-ink/60">{sub}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  )
}

export function Btn({ variant = 'dark', className = '', ...p }) {
  const v = {
    dark: 'bg-ink text-cream hover:bg-mirch',
    light: 'bg-white ring-1 ring-ink/15 hover:ring-ink/40',
    danger: 'bg-white text-mirch ring-1 ring-mirch/40 hover:bg-mirch hover:text-cream',
    accent: 'bg-haldi text-ink hover:bg-ink hover:text-cream',
  }
  return <button className={cx('inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40', v[variant], className)} {...p} />
}

export const inputCls = 'w-full rounded-lg bg-white px-3 py-2 text-sm ring-1 ring-ink/15 outline-none focus:ring-2 focus:ring-ink'

export function Field({ label, hint, children, className = '' }) {
  return (
    <label className={cx('block', className)}>
      <span className="mb-1 block text-xs font-medium text-ink/70">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink/50">{hint}</span>}
    </label>
  )
}

const tones = {
  green: 'bg-leaf/12 text-leaf', red: 'bg-mirch/10 text-mirch', yellow: 'bg-haldi/25 text-ink',
  gray: 'bg-ink/8 text-ink/70', blue: 'bg-sky-100 text-sky-800', purple: 'bg-violet-100 text-violet-800',
}
export function Badge({ tone = 'gray', children }) {
  return <span className={cx('inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium', tones[tone])}>{children}</span>
}

export const statusTone = (s) => ({ placed: 'gray', paid: 'yellow', packed: 'purple', shipped: 'blue', out_for_delivery: 'blue', delivered: 'green', cancelled: 'red', refunded: 'red' }[s] || 'gray')

export function Table({ head, children, empty }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="text-xs uppercase tracking-wide text-ink/50">
          <tr>{head.map((h, i) => <th key={i} className={cx('border-b border-ink/10 px-3 py-2 font-medium', h.right && 'text-right')}>{h.label ?? h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-ink/5">{children}</tbody>
      </table>
      {empty && <p className="py-10 text-center text-sm text-ink/50">{empty}</p>}
    </div>
  )
}

export function Toggle({ checked, onChange, label, disabled }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={() => onChange(!checked)}
      className={cx('relative h-6 w-11 shrink-0 rounded-full transition disabled:opacity-40', checked ? 'bg-leaf' : 'bg-ink/20')}>
      <span className={cx('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition', checked ? 'left-[22px]' : 'left-0.5')} />
    </button>
  )
}

export function NoAccess() {
  return <div className="rounded-2xl bg-white p-10 text-center ring-1 ring-ink/10"><p className="font-display text-2xl">No access</p><p className="mt-2 text-sm text-ink/60">Your role does not include this section. Ask a super admin.</p></div>
}
