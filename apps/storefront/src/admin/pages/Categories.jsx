import { useState } from 'react'
import { db, useDb } from '../../lib/db.js'
import { useAdmin } from '../auth.js'
import { Btn, Card, inputCls, PageHead } from '../ui.jsx'

export default function Categories() {
  const { user } = useAdmin()
  const categories = useDb((s) => s.categories)
  const products = useDb((s) => s.products)
  const [name, setName] = useState('')
  const add = (e) => {
    e.preventDefault()
    const slug = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    if (!slug || categories.some((c) => c.slug === slug)) return
    db.update((s) => { s.categories.push({ slug, name: name.trim() }) }, { user, action: 'Category added', detail: name })
    setName('')
  }
  const rename = (slug, v) => db.update((s) => { s.categories.find((c) => c.slug === slug).name = v })
  const remove = (c) => db.update((s) => { s.categories = s.categories.filter((x) => x.slug !== c.slug) }, { user, action: 'Category deleted', detail: c.name })
  return (
    <div className="max-w-2xl">
      <PageHead title="Categories" sub="Shown as filters on the Shop page" />
      <Card>
        <ul className="divide-y divide-ink/5">
          {categories.map((c) => {
            const n = products.filter((p) => p.category === c.slug).length
            return (
              <li key={c.slug} className="flex items-center gap-3 py-2">
                <input id={`cat-${c.slug}`} aria-label="Category name" value={c.name} onChange={(e) => rename(c.slug, e.target.value)} className={inputCls} />
                <span className="w-24 shrink-0 text-sm text-ink/60">{n} products</span>
                <Btn variant="danger" disabled={n > 0} title={n ? 'Move its products first' : ''} onClick={() => remove(c)}>Delete</Btn>
              </li>
            )
          })}
        </ul>
        <form onSubmit={add} className="mt-4 flex gap-2">
          <input id="new-cat" value={name} onChange={(e) => setName(e.target.value)} placeholder="New category, e.g. Combos" aria-label="New category" className={inputCls} />
          <Btn>Add</Btn>
        </form>
      </Card>
    </div>
  )
}
