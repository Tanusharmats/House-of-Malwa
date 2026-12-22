import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { db, ORDER_STATUSES, statusLabel, useDb } from '../../lib/db.js'
import { rupees } from '../../lib/format.js'
import { useAdmin } from '../auth.js'
import { Badge, Btn, Card, Field, inputCls, PageHead, statusTone } from '../ui.jsx'

export default function OrderDetail() {
  const { orderNo } = useParams()
  const { user, can } = useAdmin()
  const order = useDb((s) => s.orders.find((o) => o.orderNo === orderNo))
  const [note, setNote] = useState('')
  const [confirm, setConfirm] = useState(null)
  if (!order) return <p>Order not found. <Link to="/admin/orders" className="underline">Back to orders</Link></p>

  const flow = ORDER_STATUSES.map((s) => s.id)
  const idx = flow.indexOf(order.status)
  const next = idx >= 0 && idx < flow.length - 1 ? flow[idx + 1] : null
  const closed = order.status === 'cancelled' || order.status === 'refunded'

  const setStatus = (to) => {
    db.update((s) => {
      const o = s.orders.find((x) => x.orderNo === orderNo)
      o.status = to
      o.history.push({ status: to, at: new Date().toISOString(), by: user.name, note: note.trim() || undefined })
      if (to === 'shipped' && !o.awb) { o.courier = 'Shiprocket'; o.awb = 'SR' + Math.floor(1e9 + Math.random() * 9e9) }
      if (to === 'cancelled' || to === 'refunded') {
        for (const i of o.items) { const v = s.products.find((p) => p.slug === i.slug)?.variants.find((v) => v.sku === i.sku); if (v) v.stock += i.qty }
      }
    }, { user, action: `Order → ${statusLabel(to)}`, detail: orderNo + (note ? ` (${note})` : '') })
    setNote(''); setConfirm(null)
  }
  const c = order.customer

  return (
    <div>
      <PageHead title={order.orderNo} sub={`Placed ${new Date(order.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}`}>
        <Badge tone={statusTone(order.status)}>{statusLabel(order.status)}</Badge>
        <Link to="/admin/orders" className="text-sm text-ink/60 hover:text-ink">← All orders</Link>
      </PageHead>
      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-4">
          <Card title="Items">
            <ul className="divide-y divide-ink/5 text-sm">
              {order.items.map((i) => (
                <li key={i.slug + i.sku} className="flex justify-between py-2"><span>{i.name} · {i.size} × {i.qty}</span><span className="tabular-nums">{rupees(i.price * i.qty)}</span></li>
              ))}
            </ul>
            <div className="mt-3 space-y-1 border-t border-ink/10 pt-3 text-sm">
              <p className="flex justify-between"><span>Subtotal</span><span>{rupees(order.subtotal)}</span></p>
              <p className="flex justify-between"><span>Shipping</span><span>{order.shipping ? rupees(order.shipping) : 'Free'}</span></p>
              <p className="flex justify-between font-semibold"><span>Total ({order.paymentMethod.toUpperCase()})</span><span>{rupees(order.total)}</span></p>
            </div>
          </Card>
          <Card title="Timeline">
            <ol className="space-y-3 text-sm">
              {[...order.history].reverse().map((h, i) => (
                <li key={i} className="flex gap-3">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-haldi" />
                  <div><p className="font-medium">{statusLabel(h.status)}</p><p className="text-xs text-ink/50">{new Date(h.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })} · {h.by}{h.note ? ` · “${h.note}”` : ''}</p></div>
                </li>
              ))}
            </ol>
          </Card>
        </div>
        <div className="space-y-4">
          {can('orders.manage') && !closed && (
            <Card title="Update order">
              <Field label="Note (optional, saved in the timeline)"><input id="order-note" value={note} onChange={(e) => setNote(e.target.value)} className={inputCls} /></Field>
              <div className="mt-3 flex flex-wrap gap-2">
                {next && <Btn onClick={() => setStatus(next)}>Mark as {statusLabel(next)}</Btn>}
                {order.status !== 'delivered' && <Btn variant="danger" onClick={() => setConfirm('cancelled')}>Cancel order</Btn>}
                {order.status === 'delivered' && <Btn variant="danger" onClick={() => setConfirm('refunded')}>Refund</Btn>}
              </div>
              {confirm && (
                <div className="mt-3 rounded-lg bg-mirch/10 p-3 text-sm">
                  <p>{confirm === 'cancelled' ? 'Cancel this order and return its packs to stock?' : `Refund ${rupees(order.total)} and return the packs to stock?`}</p>
                  <div className="mt-2 flex gap-2"><Btn variant="danger" onClick={() => setStatus(confirm)}>Yes, {confirm === 'cancelled' ? 'cancel' : 'refund'}</Btn><Btn variant="light" onClick={() => setConfirm(null)}>No</Btn></div>
                </div>
              )}
              <p className="mt-3 text-xs text-ink/50">The customer sees each change on the Track order page.</p>
            </Card>
          )}
          <Card title="Customer">
            <p className="font-medium">{c.name}</p>
            <p className="text-sm text-ink/70">{c.phone} · {c.email}</p>
            <p className="mt-3 text-sm text-ink/70">{c.address}, {c.city}, {c.state} {c.pincode}</p>
          </Card>
          {order.awb && <Card title="Shipping"><p className="text-sm">{order.courier} · AWB <span className="font-mono">{order.awb}</span></p></Card>}
        </div>
      </div>
    </div>
  )
}
