import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useDb, ORDER_STATUSES, statusLabel } from '../lib/db.js'
import { rupees } from '../lib/format.js'
import { Button } from '../components/bits.jsx'

export default function TrackOrder() {
  const [params, setParams] = useSearchParams()
  const [error, setError] = useState('')
  const orderNo = params.get('order') || ''
  const phone = params.get('phone') || ''
  const orders = useDb((s) => s.orders)
  const getOrder = (no) => orders.find((o) => o.orderNo === no?.trim().toUpperCase())
  const order = orderNo && getOrder(orderNo)
  const valid = order && order.customer.phone === phone

  const submit = (e) => {
    e.preventDefault()
    const d = Object.fromEntries(new FormData(e.currentTarget))
    const o = getOrder(d.order)
    if (!o || o.customer.phone !== d.phone.trim()) { setError('We could not find an order with that number and phone.'); return }
    setError('')
    setParams({ order: o.orderNo, phone: d.phone.trim() })
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-12 md:py-16">
      <h1 className="font-display text-5xl md:text-6xl">Track your order</h1>
      <form onSubmit={submit} className="mt-8 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <input name="order" defaultValue={orderNo} required placeholder="Order number, e.g. HOM12345678" aria-label="Order number"
          className="rounded-xl bg-paper px-4 py-3 ring-1 ring-ink/20 outline-none focus:ring-2 focus:ring-ink" />
        <input name="phone" defaultValue={phone} required placeholder="Mobile number" aria-label="Mobile number" inputMode="numeric"
          className="rounded-xl bg-paper px-4 py-3 ring-1 ring-ink/20 outline-none focus:ring-2 focus:ring-ink" />
        <Button>Track</Button>
      </form>
      {error && <p className="mt-4 text-mirch">{error}</p>}
      {!valid && !error && <p className="mt-4 text-sm text-ink/60">Place a demo order first; its number appears on the confirmation page.</p>}

      {valid && (
        <section className="mt-12 rounded-3xl bg-paper p-6 ring-1 ring-ink/10 md:p-10">
          <div className="flex flex-wrap justify-between gap-2">
            <div>
              <p className="text-xs uppercase tracking-widest text-ink/50">Order</p>
              <p className="font-display text-3xl">{order.orderNo}</p>
            </div>
            <div className="text-right">
              <p className="text-xs uppercase tracking-widest text-ink/50">Total</p>
              <p className="font-display text-3xl">{rupees(order.total)}</p>
            </div>
          </div>
          {order.courier && <p className="mt-4 text-sm text-ink/60">Courier: {order.courier} · AWB {order.awb}</p>}
          <ol className="mt-10 space-y-0">
            {timeline(order).map((s, i, all) => (
              <li key={s.id} className="relative flex gap-5 pb-8 last:pb-0">
                {i < all.length - 1 && <span className={`absolute left-[11px] top-6 h-full w-0.5 ${all[i + 1].done ? 'bg-leaf' : 'bg-ink/15'}`} />}
                <span className={`relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs ${s.done ? (s.bad ? 'bg-mirch text-cream' : 'bg-leaf text-cream') : 'bg-cream ring-2 ring-ink/20'}`}>
                  {s.done ? (s.bad ? '!' : '✓') : ''}
                </span>
                <div>
                  <p className={`font-semibold ${s.done ? '' : 'text-ink/40'}`}>{s.label}</p>
                  {s.at && <p className="text-sm text-ink/50">{new Date(s.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</p>}
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-xs text-ink/50">Demo: the store team moves this order along from the admin panel (/admin). In production, courier updates also drive it.</p>
        </section>
      )}
    </div>
  )
}

function timeline(order) {
  const at = (id) => order.history.find((h) => h.status === id)?.at
  if (order.status === 'cancelled' || order.status === 'refunded') {
    return [...order.history.map((h) => ({ id: h.status, label: statusLabel(h.status), at: h.at, done: true, bad: h.status === 'cancelled' || h.status === 'refunded' }))]
  }
  return ORDER_STATUSES.map((st) => ({ id: st.id, label: st.label, at: at(st.id), done: !!at(st.id) }))
}
