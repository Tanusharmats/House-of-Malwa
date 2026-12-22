import { useState } from 'react'
import { db, useDb } from '../../lib/db.js'
import { useAdmin } from '../auth.js'
import { Badge, Btn, Card, inputCls, PageHead, Table } from '../ui.jsx'

export default function Inventory() {
  const { user } = useAdmin()
  const products = useDb((s) => s.products)
  const threshold = useDb((s) => s.settings.lowStockThreshold)
  const [adj, setAdj] = useState({})
  const [onlyLow, setOnlyLow] = useState(false)
  const rows = products.flatMap((p) => p.variants.map((v) => ({ p, v, key: p.slug + ':' + v.sku }))).filter((r) => !onlyLow || r.v.stock <= threshold)
  const apply = (r, delta) => {
    if (!delta) return
    db.update((s) => { const v = s.products.find((x) => x.slug === r.p.slug).variants.find((x) => x.sku === r.v.sku); v.stock = Math.max(0, v.stock + delta) },
      { user, action: delta > 0 ? 'Stock added' : 'Stock removed', detail: `${r.p.name} ${r.v.label}: ${delta > 0 ? '+' : ''}${delta}` })
    setAdj({ ...adj, [r.key]: '' })
  }
  return (
    <div>
      <PageHead title="Inventory" sub={`Low-stock alert at ${threshold} packs or fewer`}>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={onlyLow} onChange={(e) => setOnlyLow(e.target.checked)} />Only low stock</label>
      </PageHead>
      <Card>
        <Table head={['Product', 'Size', 'SKU', 'In stock', 'Adjust']}>
          {rows.map((r) => (
            <tr key={r.key}>
              <td className="px-3 py-2.5 font-medium">{r.p.name}</td>
              <td className="px-3 py-2.5">{r.v.label}</td>
              <td className="px-3 py-2.5 font-mono text-xs text-ink/60">{r.p.slug}-{r.v.sku}</td>
              <td className="px-3 py-2.5"><span className="mr-2 tabular-nums">{r.v.stock}</span>{r.v.stock === 0 ? <Badge tone="red">Sold out</Badge> : r.v.stock <= threshold && <Badge tone="yellow">Low</Badge>}</td>
              <td className="px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <input id={`adj-${r.key}`} type="number" value={adj[r.key] ?? ''} onChange={(e) => setAdj({ ...adj, [r.key]: e.target.value })} placeholder="+50 or -5" aria-label="Adjust by" className={`${inputCls} w-28`} />
                  <Btn variant="light" onClick={() => apply(r, Math.round(Number(adj[r.key] || 0)))}>Apply</Btn>
                  <Btn variant="light" onClick={() => apply(r, 50)}>+50</Btn>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      </Card>
    </div>
  )
}
