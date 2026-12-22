import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDb } from '../../lib/db.js'
import { rupees } from '../../lib/format.js'
import { useAdmin } from '../auth.js'
import { Badge, Btn, Card, inputCls, PageHead, Table } from '../ui.jsx'
import { isCounted } from '../stats.js'
import { downloadCsv } from '../csv.js'

export default function Customers() {
  const { can } = useAdmin()
  const orders = useDb((s) => s.orders)
  const [q, setQ] = useState('')
  const [sort, setSort] = useState('spent')
  const customers = useMemo(() => {
    const m = new Map()
    for (const o of orders) {
      const c = m.get(o.customer.phone) || { ...o.customer, orders: 0, spent: 0, last: o.createdAt, lastNo: o.orderNo }
      if (isCounted(o)) { c.orders++; c.spent += o.total }
      if (o.createdAt > c.last) { c.last = o.createdAt; c.lastNo = o.orderNo }
      m.set(o.customer.phone, c)
    }
    return [...m.values()]
  }, [orders])
  const t = q.trim().toLowerCase()
  const list = customers.filter((c) => !t || [c.name, c.phone, c.email, c.city].join(' ').toLowerCase().includes(t))
    .sort((a, b) => (sort === 'recent' ? b.last.localeCompare(a.last) : b[sort] - a[sort]))
  return (
    <div>
      <PageHead title="Customers" sub={`${customers.length} customers · ${customers.filter((c) => c.orders > 1).length} repeat buyers`}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone, city" aria-label="Search customers" className={`${inputCls} w-56`} />
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort" className="rounded-lg bg-white px-3 py-2 text-sm ring-1 ring-ink/15">
          <option value="spent">Top spenders</option><option value="orders">Most orders</option><option value="recent">Most recent</option>
        </select>
        {can('reports.export') && <Btn variant="light" onClick={() => downloadCsv('customers.csv', list.map((c) => ({ name: c.name, phone: c.phone, email: c.email, city: c.city, state: c.state, orders: c.orders, spent_inr: c.spent / 100 })))}>Export CSV</Btn>}
      </PageHead>
      <Card>
        <Table head={['Customer', 'Location', 'Orders', 'Spent', 'Last order']} empty={!list.length && 'No customers match.'}>
          {list.slice(0, 100).map((c) => (
            <tr key={c.phone}>
              <td className="px-3 py-2.5"><span className="font-medium">{c.name}</span> {c.orders > 2 && <Badge tone="yellow">Loyal</Badge>}<span className="block text-xs text-ink/50">{c.phone} · {c.email}</span></td>
              <td className="px-3 py-2.5 text-ink/70">{c.city}, {c.state}</td>
              <td className="px-3 py-2.5 tabular-nums">{c.orders}</td>
              <td className="px-3 py-2.5 tabular-nums">{rupees(c.spent)}</td>
              <td className="px-3 py-2.5"><Link to={`/admin/orders/${c.lastNo}`} className="text-mirch hover:underline">{new Date(c.last).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</Link></td>
            </tr>
          ))}
        </Table>
      </Card>
    </div>
  )
}
