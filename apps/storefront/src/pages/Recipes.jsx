import { Link } from 'react-router-dom'
import { recipes } from '../data/catalog.js'
import { useProducts } from '../lib/db.js'

export default function Recipes() {
  const products = useProducts()
  const getProduct = (s) => products.find((p) => p.slug === s)
  return (
    <div className="mx-auto max-w-7xl px-5 py-12 md:py-16">
      <h1 className="font-display text-5xl md:text-7xl">Recipes</h1>
      <p className="mt-3 max-w-xl text-ink/70">Malwa puts sev on everything. Here's where to start.</p>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {recipes.map((r) => {
          const p = getProduct(r.uses)
          return (
            <Link key={r.slug} to={`/recipes/${r.slug}`} className="group overflow-hidden rounded-3xl bg-paper ring-1 ring-ink/10 transition hover:-translate-y-1 hover:shadow-xl">
              <div className="flex h-48 items-end p-6" style={{ background: p.colour }}>
                <p className="font-display text-4xl" style={{ color: p.accent }}>{r.title}</p>
              </div>
              <div className="p-6">
                <p className="text-xs uppercase tracking-widest text-ink/50">{r.time} · serves {r.serves} · uses {p.name}</p>
                <p className="mt-3 text-ink/70">{r.blurb}</p>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
