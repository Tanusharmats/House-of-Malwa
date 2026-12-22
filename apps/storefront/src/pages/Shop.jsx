import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { activeProducts, useCategories, useProducts, useSettings } from '../lib/db.js'
import ProductCard from '../components/ProductCard.jsx'
import { rupees } from '../lib/format.js'

const sorts = {
  featured: () => 0,
  'price-asc': (a, b) => a.variants[0].price - b.variants[0].price,
  'price-desc': (a, b) => b.variants[0].price - a.variants[0].price,
  rating: (a, b) => b.rating - a.rating,
  heat: (a, b) => b.heat - a.heat,
}

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const category = params.get('category') || 'all'
  const q = params.get('q') || ''
  const sort = params.get('sort') || 'featured'
  const all = useProducts()
  const categories = useCategories()
  const settings = useSettings()

  const set = (key, value) => {
    const next = new URLSearchParams(params)
    value && value !== 'all' && value !== 'featured' ? next.set(key, value) : next.delete(key)
    setParams(next, { replace: true })
  }

  const list = useMemo(() => {
    const term = q.trim().toLowerCase()
    return activeProducts(all)
      .filter((p) => category === 'all' || p.category === category)
      .filter((p) => !term || (p.name + p.short + p.ingredients).toLowerCase().includes(term))
      .sort(sorts[sort] || sorts.featured)
  }, [category, q, sort, all])

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 md:py-16">
      <h1 className="font-display text-5xl md:text-7xl">Shop</h1>
      <p className="mt-3 max-w-xl text-ink/70">Every flavour comes in 200 g, 500 g and 1 kg packs. Free shipping over {rupees(settings.freeShippingPaise)}.</p>

      <div className="mt-10 flex flex-col gap-4 border-y border-ink/10 py-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {[{ slug: 'all', name: 'All' }, ...categories].map((c) => (
            <button key={c.slug} onClick={() => set('category', c.slug)}
              className={`rounded-full px-4 py-2 text-sm transition ${category === c.slug ? 'bg-ink text-cream' : 'ring-1 ring-ink/20 hover:ring-ink'}`}>
              {c.name}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input value={q} onChange={(e) => set('q', e.target.value)} placeholder="Search sev, garlic, spicy…" aria-label="Search products"
            className="w-full rounded-full bg-paper px-4 py-2 text-sm ring-1 ring-ink/20 outline-none focus:ring-ink md:w-64" />
          <select value={sort} onChange={(e) => set('sort', e.target.value)} aria-label="Sort"
            className="rounded-full bg-paper px-4 py-2 text-sm ring-1 ring-ink/20 outline-none">
            <option value="featured">Featured</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="rating">Top rated</option>
            <option value="heat">Spiciest</option>
          </select>
        </div>
      </div>

      {list.length ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => <ProductCard key={p.slug} product={p} />)}
        </div>
      ) : (
        <p className="py-24 text-center font-display text-3xl text-ink/50">No sev matches “{q}”.</p>
      )}
    </div>
  )
}
