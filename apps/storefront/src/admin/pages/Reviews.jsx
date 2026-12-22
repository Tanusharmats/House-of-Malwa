import { useState } from 'react'
import { db, useDb } from '../../lib/db.js'
import { useAdmin } from '../auth.js'
import { Stars } from '../../components/bits.jsx'
import { Badge, Btn, Card, PageHead } from '../ui.jsx'

export default function Reviews() {
  const { user } = useAdmin()
  const reviews = useDb((s) => s.reviews)
  const products = useDb((s) => s.products)
  const [tab, setTab] = useState('pending')
  const list = reviews.filter((r) => tab === 'all' || r.status === tab).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const set = (r, status) => db.update((s) => { s.reviews.find((x) => x.id === r.id).status = status }, { user, action: `Review ${status}`, detail: `${r.name} on ${r.productSlug}` })
  return (
    <div className="max-w-4xl">
      <PageHead title="Reviews" sub="Only approved reviews appear on the store" />
      <div className="mb-4 flex gap-2">
        {['pending', 'approved', 'hidden', 'all'].map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded-full px-3 py-1.5 text-sm capitalize ${tab === t ? 'bg-ink text-cream' : 'bg-white ring-1 ring-ink/10'}`}>
            {t} <span className="opacity-60">{t === 'all' ? reviews.length : reviews.filter((r) => r.status === t).length}</span>
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {list.map((r) => (
          <Card key={r.id}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2"><Stars value={r.rating} /><Badge tone={r.status === 'approved' ? 'green' : r.status === 'pending' ? 'yellow' : 'gray'}>{r.status}</Badge></div>
                <p className="mt-2">{r.text}</p>
                <p className="mt-1 text-xs text-ink/50">{r.name}, {r.city} · {products.find((p) => p.slug === r.productSlug)?.name || r.productSlug} · {new Date(r.createdAt).toLocaleDateString('en-IN')}</p>
              </div>
              <div className="flex gap-2">
                {r.status !== 'approved' && <Btn onClick={() => set(r, 'approved')}>Approve</Btn>}
                {r.status !== 'hidden' && <Btn variant="light" onClick={() => set(r, 'hidden')}>Hide</Btn>}
              </div>
            </div>
          </Card>
        ))}
        {!list.length && <p className="py-10 text-center text-sm text-ink/50">Nothing here.</p>}
      </div>
    </div>
  )
}
