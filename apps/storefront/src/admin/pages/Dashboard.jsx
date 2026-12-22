import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { db, ORDER_STATUSES, END_STATUSES, statusLabel, useDb, WIDGETS } from '../../lib/db.js'
import { rupees } from '../../lib/format.js'
import { useAdmin } from '../auth.js'
import { Badge, Btn, Card, PageHead, statusTone, cx } from '../ui.jsx'
import { Bars, LineChart } from '../charts.jsx'
import { daily, groupSum, pct, rangeFor, summarize } from '../stats.js'
import { downloadCsv } from '../csv.js'

const RANGES = [['7', 'Last 7 days'], ['30', 'Last 30 days'], ['90', 'Last 90 days'], ['month', 'This month']]
const short = (p) => (p >= 1e7 ? '₹' + (p / 1e7).toFixed(1) + 'L' : p >= 1e5 ? '₹' + (p / 1e5).toFixed(1) + 'k' : rupees(p))

export default function Dashboard() {
  const { user, can } = useAdmin()
  const orders = useDb((s) => s.orders)
  const products = useDb((s) => s.products)
  const settings = useDb((s) => s.settings)
  const saved = useDb((s) => s.dashboards[user.id])
  const [range, setRange] = useState(saved?.range || '30')
  const [editing, setEditing] = useState(false)

  const layout = useMemo(() => {
    const list = saved?.widgets || WIDGETS.map(([id]) => ({ id, visible: true }))
    const known = new Set(list.map((w) => w.id))
    return [...list, ...WIDGETS.filter(([id]) => !known.has(id)).map(([id]) => ({ id, visible: true }))]
  }, [saved])

  const saveLayout = (widgets, r = range) => db.update((s) => { s.dashboards[user.id] = { widgets, range: r } })
  const move = (i, d) => { const w = [...layout]; const j = i + d; if (j < 0 || j >= w.length) return; [w[i], w[j]] = [w[j], w[i]]; saveLayout(w) }
  const toggle = (i) => saveLayout(layout.map((w, k) => (k === i ? { ...w, visible: !w.visible } : w)))

  const { start, end, prevStart, days } = rangeFor(range)
  const cur = useMemo(() => summarize(orders, start, end), [orders, range])
  const prev = useMemo(() => summarize(orders, prevStart, new Date(start.getTime() - 1)), [orders, range])
  const series = useMemo(() => daily(orders, start, days), [orders, range])
  const prevSeries = useMemo(() => daily(orders, prevStart, days), [orders, range])

  const top = groupSum(cur.ok, (o) => o.items.map((i) => [i.name, i]), (i) => i.price * i.qty).slice(0, 6)
  const sizes = groupSum(cur.ok, (o) => o.items.map((i) => [i.size, i]), (i) => i.qty)
  const states = groupSum(cur.ok, (o) => [[o.customer.state, o]], (o) => o.total).slice(0, 6)
  const byStatus = [...ORDER_STATUSES, ...END_STATUSES].map((s) => ({ label: s.label, v: cur.list.filter((o) => o.status === s.id).length, colour: ['cancelled', 'refunded'].includes(s.id) ? 'bg-mirch' : s.id === 'delivered' ? 'bg-leaf' : 'bg-haldi' })).filter((r) => r.v)
  const low = products.flatMap((p) => p.variants.map((v) => ({ p, v }))).filter(({ v }) => v.stock <= settings.lowStockThreshold).sort((a, b) => a.v.stock - b.v.stock)
  const toShip = orders.filter((o) => o.status === 'paid' || o.status === 'packed').length

  const exportCsv = () => downloadCsv(`orders-${range}.csv`, cur.list.map((o) => ({
    order: o.orderNo, date: new Date(o.createdAt).toLocaleString('en-IN'), customer: o.customer.name, phone: o.customer.phone,
    city: o.customer.city, state: o.customer.state, items: o.items.map((i) => `${i.name} ${i.size} x${i.qty}`).join('; '),
    total_inr: o.total / 100, status: statusLabel(o.status), payment: o.paymentMethod,
  })))

  const kpis = [
    ['Revenue', short(cur.revenue), pct(cur.revenue, prev.revenue)],
    ['Orders', cur.orders, pct(cur.orders, prev.orders)],
    ['Average order', rupees(Math.round(cur.aov / 100) * 100), pct(cur.aov, prev.aov)],
    ['Customers', cur.customers, pct(cur.customers, prev.customers)],
    ['Packs sold', cur.units, pct(cur.units, prev.units)],
    ['To ship now', toShip, null],
  ]

  const W = {
    kpis: (
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {kpis.map(([l, v, d]) => (
          <div key={l} className="rounded-2xl bg-white p-4 ring-1 ring-ink/10">
            <p className="text-xs text-ink/60">{l}</p>
            <p className="mt-1 font-display text-3xl tabular-nums">{v}</p>
            {d != null ? (
              <p className={cx('mt-1 text-xs font-medium', d >= 0 ? 'text-leaf' : 'text-mirch')}>{d >= 0 ? '▲' : '▼'} {Math.abs(d).toFixed(1)}% vs previous</p>
            ) : <Link to="/admin/orders?status=open" className="mt-1 block text-xs font-medium text-mirch hover:underline">View orders →</Link>}
          </div>
        ))}
      </div>
    ),
    revenue: (
      <Card title="Revenue per day" action={<span className="flex items-center gap-3 text-xs text-ink/60"><span className="flex items-center gap-1"><i className="inline-block h-0.5 w-4 bg-[#c47f00]" />This period</span><span className="flex items-center gap-1"><i className="inline-block w-4 border-t border-dashed border-ink/40" />Previous</span></span>}>
        <LineChart points={series} compare={prevSeries} format={short} />
      </Card>
    ),
    status: <Card title="Orders by status"><Bars rows={byStatus} /></Card>,
    topProducts: <Card title="Top products by revenue"><Bars rows={top} format={short} /></Card>,
    sizes: <Card title="Packs sold by size"><Bars rows={sizes} colour="bg-clay" /></Card>,
    states: <Card title="Revenue by state"><Bars rows={states} format={short} colour="bg-leaf" /></Card>,
    lowStock: (
      <Card title={`Low stock (≤ ${settings.lowStockThreshold})`} action={can('inventory.manage') && <Link to="/admin/inventory" className="text-xs font-medium text-mirch hover:underline">Restock →</Link>}>
        <ul className="divide-y divide-ink/5 text-sm">
          {low.map(({ p, v }) => (
            <li key={p.slug + v.sku} className="flex justify-between py-2"><span>{p.name} · {v.label}</span><Badge tone={v.stock === 0 ? 'red' : 'yellow'}>{v.stock === 0 ? 'Sold out' : `${v.stock} left`}</Badge></li>
          ))}
          {!low.length && <li className="py-6 text-center text-ink/50">All packs are well stocked</li>}
        </ul>
      </Card>
    ),
    recent: (
      <Card title="Recent orders" action={<Link to="/admin/orders" className="text-xs font-medium text-mirch hover:underline">All orders →</Link>}>
        <ul className="divide-y divide-ink/5 text-sm">
          {orders.slice(0, 7).map((o) => (
            <li key={o.orderNo}>
              <Link to={`/admin/orders/${o.orderNo}`} className="flex items-center justify-between gap-3 py-2 hover:text-mirch">
                <span className="min-w-0"><span className="font-medium">{o.orderNo}</span> <span className="text-ink/50">· {o.customer.name}</span></span>
                <span className="flex shrink-0 items-center gap-3"><Badge tone={statusTone(o.status)}>{statusLabel(o.status)}</Badge><span className="tabular-nums">{rupees(o.total)}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    ),
  }
  const wide = new Set(['kpis', 'revenue'])

  return (
    <div>
      <PageHead title={`Namaste, ${user.name.split(' ')[0]}`} sub={`${start.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} to ${end.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}, compared with the ${days} days before`}>
        <select value={range} onChange={(e) => { setRange(e.target.value); saveLayout(layout, e.target.value) }} aria-label="Date range"
          className="rounded-lg bg-white px-3 py-2 text-sm ring-1 ring-ink/15">
          {RANGES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        {can('reports.export') && <Btn variant="light" onClick={exportCsv}>Export CSV</Btn>}
        <Btn variant={editing ? 'dark' : 'light'} onClick={() => setEditing(!editing)}>{editing ? 'Done' : 'Customise'}</Btn>
      </PageHead>

      {editing && (
        <Card title="Your dashboard" className="mb-6">
          <p className="-mt-2 mb-3 text-xs text-ink/60">Show, hide and reorder sections. Saved for your account.</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {layout.map((w, i) => (
              <li key={w.id} className="flex items-center justify-between gap-2 rounded-lg bg-[#f4f1ea] px-3 py-2 text-sm">
                <label className="flex items-center gap-2"><input type="checkbox" checked={w.visible} onChange={() => toggle(i)} />{WIDGETS.find(([id]) => id === w.id)?.[1]}</label>
                <span className="flex gap-1">
                  <button aria-label="Move up" className="rounded px-2 ring-1 ring-ink/15 disabled:opacity-30" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
                  <button aria-label="Move down" className="rounded px-2 ring-1 ring-ink/15 disabled:opacity-30" disabled={i === layout.length - 1} onClick={() => move(i, 1)}>↓</button>
                </span>
              </li>
            ))}
          </ul>
          <Btn variant="light" className="mt-3" onClick={() => saveLayout(WIDGETS.map(([id]) => ({ id, visible: true })))}>Reset layout</Btn>
        </Card>
      )}

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
        {layout.filter((w) => w.visible).map((w) => (
          <div key={w.id} className={wide.has(w.id) ? "min-w-0 lg:col-span-2" : "min-w-0"}>{W[w.id]}</div>
        ))}
      </div>
    </div>
  )
}
