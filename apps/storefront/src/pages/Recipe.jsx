import { Link, useParams } from 'react-router-dom'
import { recipes } from '../data/catalog.js'
import { useProducts } from '../lib/db.js'
import Packet from '../components/Packet.jsx'
import { Button } from '../components/bits.jsx'
import { useCart } from '../lib/cart.jsx'
import NotFound from './NotFound.jsx'

export default function Recipe() {
  const { slug } = useParams()
  const r = recipes.find((x) => x.slug === slug)
  const cart = useCart()
  const products = useProducts()
  const getProduct = (s) => products.find((p) => p.slug === s)
  if (!r) return <NotFound />
  const p = getProduct(r.uses)
  return (
    <article>
      <header style={{ background: p.colour, color: p.accent }}>
        <div className="mx-auto max-w-5xl px-5 py-16 md:py-24">
          <Link to="/recipes" className="text-xs uppercase tracking-widest opacity-70 hover:opacity-100">← Recipes</Link>
          <h1 className="mt-6 font-display text-5xl md:text-8xl">{r.title}</h1>
          <p className="mt-4 max-w-xl text-lg opacity-80">{r.blurb}</p>
          <p className="mt-6 text-sm uppercase tracking-widest opacity-70">{r.time} · serves {r.serves}</p>
        </div>
      </header>
      <div className="mx-auto grid max-w-5xl gap-12 px-5 py-16 md:grid-cols-[1fr_1.5fr]">
        <section>
          <h2 className="font-display text-3xl">Ingredients</h2>
          <ul className="mt-4 space-y-2">
            {r.ingredients.map((i) => <li key={i} className="border-b border-ink/10 pb-2">{i}</li>)}
          </ul>
          <div className="mt-10 rounded-3xl bg-paper p-6 ring-1 ring-ink/10">
            <Packet product={p} className="mx-auto h-40" />
            <p className="mt-4 text-center font-display text-xl">Made with {p.name}</p>
            <Button className="mt-4 w-full" onClick={() => cart.add(p.slug, p.variants[0].sku)}>Add {p.variants[0].label}</Button>
          </div>
        </section>
        <section>
          <h2 className="font-display text-3xl">Method</h2>
          <ol className="mt-4 space-y-6">
            {r.steps.map((s, i) => (
              <li key={i} className="flex gap-5">
                <span className="font-display text-4xl text-haldi">{i + 1}</span>
                <p className="pt-2 text-lg">{s}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </article>
  )
}
