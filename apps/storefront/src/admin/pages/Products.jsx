import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDb } from '../../lib/db.js'
import { rupees } from '../../lib/format.js'
import { useAdmin } from '../auth.js'
import Packet from '../../components/Packet.jsx'
import { Badge, Btn, Card, inputCls, PageHead, Table } from '../ui.jsx'

export default function Products() {
  const { can } = useAdmin()
  const products = useDb((s) => s.products)
  const categories = useDb((s) => s.categories)
  const [q, setQ] = useState('')
  const navigate = useNavigate()
  const list = products.filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <div>
      <PageHead title="Products" sub={`${products.length} products · ${products.reduce((a, p) => a + p.variants.length, 0)} packet sizes`}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" aria-label="Search products" className={`${inputCls} w-56`} />
        {can('products.manage') && <Btn onClick={() => navigate('/admin/products/new')}>Add product</Btn>}
      </PageHead>
      <Card>
        <Table head={['Product', 'Category', 'Packet sizes', 'Stock', 'Status', '']} empty={!list.length && 'No products.'}>
          {list.map((p) => {
            const stock = p.variants.reduce((a, v) => a + v.stock, 0)
            return (
              <tr key={p.slug}>
                <td className="px-3 py-2.5">
                  <Link to={`/admin/products/${p.slug}`} className="flex items-center gap-3 hover:text-mirch">
                    <span className="flex h-12 w-10 items-center justify-center rounded-lg" style={{ background: p.colour + '33' }}><Packet product={p} className="h-10" /></span>
                    <span className="font-medium">{p.name}</span>
                  </Link>
                </td>
                <td className="px-3 py-2.5 text-ink/70">{categories.find((c) => c.slug === p.category)?.name || '—'}</td>
                <td className="px-3 py-2.5 text-ink/70">{p.variants.map((v) => `${v.label} ${rupees(v.price)}`).join(' · ')}</td>
                <td className="px-3 py-2.5 tabular-nums">{stock}</td>
                <td className="px-3 py-2.5"><Badge tone={p.status === 'active' ? 'green' : 'gray'}>{p.status === 'active' ? 'Live' : 'Draft'}</Badge></td>
                <td className="px-3 py-2.5 text-right"><Link to={`/admin/products/${p.slug}`} className="text-sm text-mirch hover:underline">{can('products.manage') ? 'Edit' : 'View'}</Link></td>
              </tr>
            )
          })}
        </Table>
      </Card>
    </div>
  )
}
