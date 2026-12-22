import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { db, ORDER_STATUSES, END_STATUSES, statusLabel, useDb } from '../../lib/db.js'
import { rupees } from '../../lib/format.js'
import { useAdmin } from '../auth.js'
import { Badge, Btn, Card, inputCls, PageHead, statusTone, Table } from '../ui.jsx'
import { downloadCsv } from '../csv.js'

const PAGE = 25

export default function Orders() {
  const { user, can } = useAdmin()
  const orders = useDb((s) => s.orders)
  const [params, setParams] = useSearchParams()
  const status = params.get('status') || 'all'
  const [q, setQ] = useState('')
  const [page, setPage] = useState(0)
  const [picked, setPicked] = useState(new Set())

  const list = useMemo(() => {
    const t = q.trim().toLowerCase()
    return orders.filter((o) =>
      (status === 'all' || (status === 'open' ? ['paid', 'packed'].includes(o.status) : o.status === status)) &&
      (!t || [o.orderNo, o.customer.name, o.customer.phone, o.customer.city, o.customer.email].join(' ').toLowerCase().includes(t)))
  }, [orders, status, q])
  const rows = list.slice(page * PAGE, page * PAGE + PAGE)
  const setStatus = (v) => { setPage(0); setPicked(new Set()); setParams(v === 'all' ? {} : { status: v }) }

  const bulk = (to) => {
    const nos = [...picked]
    db.update((s) => {
      for (const o of s.orders) if (picked.has(o.orderNo) && o.status !== to) {
        o.status = to
        o.history.push({ status: to, at: new Date().toISOString(), by: user.name })
        if (to === 'shipped' && !o.awb) { o.courier = 'Shiprocket'; o.awb = 'SR' + Math.floor(1e9 + Math.random() * 9e9) }
      }
    }, { user, action: `Bulk status → ${statusLabel(to)}`, detail: nos.join(', ') })
    setPicked(new Set())
  }

  const tabs = [['all', 'All'], ['open', 'To ship'], ...[...ORDER_STATUSES, ...END_STATUSES].map((s) => [s.id, s.label])]

  return (
    <div>
      <PageHead title="Orders" sub={`${list.length} orders`}>
        <input value={q} onChange={(e) => { setQ(e.target.value); setPage(0) }} placeholder="Search order, name, phone, city" aria-label="Search orders" className={`${inputCls} w-64`} />
        {can('reports.export') && <Btn variant="light" onClick={() => downloadCsv('orders.csv', list.map((o) => ({ order: o.orderNo, date: o.createdAt, customer: o.customer.name, phone: o.customer.phone, state: o.customer.state, total_inr: o.total / 100, status: statusLabel(o.status) })))}>Export CSV</Btn>}
      </PageHead>
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {tabs.map(([v, l]) => (
          <button key={v} onClick={() => setStatus(v)} className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm ${status === v ? 'bg-ink text-cream' : 'bg-white ring-1 ring-ink/10'}`}>
            {l} <span className="opacity-60">{v === 'all' ? orders.length : orders.filter((o) => (v === 'open' ? ['paid', 'packed'].includes(o.status) : o.status === v)).length}</span>
          </button>
        ))}
      </div>
      {picked.size > 0 && can('orders.manage') && (
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl bg-ink px-4 py-2 text-sm text-cream">
          {picked.size} selected · mark as
          {['packed', 'shipped', 'out_for_delivery', 'delivered'].map((s) => <Btn key={s} variant="accent" className="py-1" onClick={() => bulk(s)}>{statusLabel(s)}</Btn>)}
          <button className="ml-auto text-cream/60 hover:text-cream" onClick={() => setPicked(new Set())}>Clear</button>
        </div>
      )}
      <Card>
        <Table head={['', 'Order', 'Date', 'Customer', 'Items', 'Status', { label: 'Total', right: true }]} empty={!rows.length && 'No orders match.'}>
          {rows.map((o) => (
            <tr key={o.orderNo} className="hover:bg-ink/[.02]">
              <td className="px-3 py-2.5"><input type="checkbox" aria-label={`Select ${o.orderNo}`} checked={picked.has(o.orderNo)} onChange={() => { const n = new Set(picked); n.has(o.orderNo) ? n.delete(o.orderNo) : n.add(o.orderNo); setPicked(n) }} /></td>
              <td className="px-3 py-2.5 font-medium"><Link to={`/admin/orders/${o.orderNo}`} className="hover:text-mirch">{o.orderNo}</Link></td>
              <td className="px-3 py-2.5 text-ink/60">{new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
              <td className="px-3 py-2.5">{o.customer.name}<span className="block text-xs text-ink/50">{o.customer.city}</span></td>
              <td className="px-3 py-2.5 text-ink/70">{o.items.reduce((a, i) => a + i.qty, 0)} packs</td>
              <td className="px-3 py-2.5"><Badge tone={statusTone(o.status)}>{statusLabel(o.status)}</Badge></td>
              <td className="px-3 py-2.5 text-right tabular-nums">{rupees(o.total)}</td>
            </tr>
          ))}
        </Table>
        {list.length > PAGE && (
          <div className="mt-4 flex items-center justify-between text-sm">
            <span className="text-ink/60">{page * PAGE + 1}–{Math.min(list.length, (page + 1) * PAGE)} of {list.length}</span>
            <span className="flex gap-2"><Btn variant="light" disabled={!page} onClick={() => setPage(page - 1)}>Previous</Btn><Btn variant="light" disabled={(page + 1) * PAGE >= list.length} onClick={() => setPage(page + 1)}>Next</Btn></span>
          </div>
        )}
      </Card>
    </div>
  )
}
