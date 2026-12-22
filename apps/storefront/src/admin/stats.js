// Dashboard figures computed from the orders. In production the Admin service
// gets these from the Order service (or a reporting table) for the chosen range.
export const DAY = 86400000
export const isCounted = (o) => o.status !== 'cancelled' && o.status !== 'refunded'

export function rangeFor(key) {
  const end = new Date(); end.setHours(23, 59, 59, 999)
  let days
  if (key === 'month') {
    const start = new Date(end.getFullYear(), end.getMonth(), 1)
    days = Math.round((end - start) / DAY)
  } else days = Number(key)
  const start = new Date(end.getTime() - days * DAY + 1)
  const prevStart = new Date(start.getTime() - days * DAY)
  return { start, end, prevStart, days }
}

export function summarize(orders, from, to) {
  const list = orders.filter((o) => { const t = new Date(o.createdAt); return t >= from && t <= to })
  const ok = list.filter(isCounted)
  const revenue = ok.reduce((s, o) => s + o.total, 0)
  const units = ok.reduce((s, o) => s + o.items.reduce((a, i) => a + i.qty, 0), 0)
  const customers = new Set(ok.map((o) => o.customer.phone)).size
  return { list, ok, revenue, orders: ok.length, aov: ok.length ? revenue / ok.length : 0, units, customers }
}

export function daily(orders, start, days) {
  const out = Array.from({ length: days }, (_, i) => {
    const d = new Date(start.getTime() + i * DAY)
    return { v: 0, label: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), full: d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }) }
  })
  for (const o of orders) {
    if (!isCounted(o)) continue
    const i = Math.floor((new Date(o.createdAt) - start) / DAY)
    if (i >= 0 && i < days) out[i].v += o.total
  }
  return out
}

export function groupSum(orders, keyFn, valFn) {
  const m = new Map()
  for (const o of orders) for (const [k, v] of keyFn(o).map((k) => [k[0], valFn(k[1])])) m.set(k, (m.get(k) || 0) + v)
  return [...m.entries()].map(([label, v]) => ({ label, v })).sort((a, b) => b.v - a.v)
}

export const pct = (a, b) => (b ? ((a - b) / b) * 100 : a ? 100 : 0)
