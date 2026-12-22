import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { activeProducts, useDb, useProducts } from '../lib/db.js'
import ProductModel from '../components/pack3d/index.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { Button, Heat, Stars } from '../components/bits.jsx'
import { rupees } from '../lib/format.js'
import { useCart } from '../lib/cart.jsx'
import NotFound from './NotFound.jsx'

export default function Product() {
  const { slug } = useParams()
  const products = activeProducts(useProducts())
  const product = products.find((p) => p.slug === slug)
  const allReviews = useDb((s) => s.reviews)
  const reviews = allReviews.filter((r) => r.productSlug === slug && r.status === 'approved')
  const cart = useCart()
  const [sku, setSku] = useState(null)
  const [qty, setQty] = useState(1)
  if (!product) return <NotFound />

  const variant = product.variants.find((v) => v.sku === sku) || product.variants.find((v) => v.stock > 0) || product.variants[0]
  const out = variant.stock === 0
  const perKg = Math.round(variant.price / (variant.grams / 1000))

  return (
    <div>
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-10 md:grid-cols-2 md:py-16">
        <div className="relative rounded-[2.5rem] md:sticky md:top-24 md:self-start" style={{ background: product.colour + '2a' }}>
          <ProductModel product={product} size={variant.label} className="aspect-square w-full" fallbackClassName="w-[58%] drop-shadow-2xl" />
          <p className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 text-[11px] uppercase tracking-[0.25em] text-ink/50">Drag to turn · 3D</p>
        </div>

        <div>
          <nav className="text-xs uppercase tracking-widest text-ink/50">
            <Link to="/shop" className="hover:text-mirch">Shop</Link> / {product.name}
          </nav>
          <h1 className="mt-4 font-display text-5xl leading-none md:text-6xl">{product.name}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
            <span className="flex items-center gap-2"><Stars value={product.rating} /> {product.rating} ({product.reviewsCount} reviews)</span>
            <Heat level={product.heat} />
          </div>
          <p className="mt-6 text-lg text-ink/75">{product.description}</p>

          <fieldset className="mt-8">
            <legend className="text-xs font-semibold uppercase tracking-widest">Packet size</legend>
            <div className="mt-3 grid grid-cols-3 gap-3">
              {product.variants.map((v) => (
                <button key={v.sku} onClick={() => { setSku(v.sku); setQty(1) }} disabled={v.stock === 0} aria-pressed={v.sku === variant.sku}
                  className={`rounded-2xl px-3 py-4 text-center transition ${v.sku === variant.sku ? 'bg-ink text-cream' : 'bg-paper ring-1 ring-ink/20 hover:ring-ink'} disabled:cursor-not-allowed disabled:opacity-40`}>
                  <span className="block font-display text-xl">{v.label}</span>
                  <span className="text-sm">{v.stock === 0 ? 'Sold out' : rupees(v.price)}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="font-display text-4xl">{rupees(variant.price)}</span>
            {variant.mrp > variant.price && <span className="text-ink/40 line-through">{rupees(variant.mrp)}</span>}
            {product.variants.length > 1 && <span className="text-sm text-ink/60">({rupees(perKg)}/kg)</span>}
          </div>
          <p className="text-xs text-ink/50">MRP inclusive of all taxes</p>
          {!out && variant.stock < 10 && <p className="mt-2 text-sm font-semibold text-mirch">Only {variant.stock} left</p>}

          <div className="mt-6 flex gap-3">
            <div className="flex items-center rounded-full ring-1 ring-ink/30">
              <button aria-label="Decrease" className="px-4 py-3" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
              <span className="w-8 text-center">{qty}</span>
              <button aria-label="Increase" className="px-4 py-3" onClick={() => setQty(Math.min(variant.stock || 1, qty + 1))}>+</button>
            </div>
            <Button className="flex-1" disabled={out} onClick={() => cart.add(product.slug, variant.sku, qty)}>
              {out ? 'Sold out' : `Add to cart · ${rupees(variant.price * qty)}`}
            </Button>
          </div>

          <dl className="mt-10 divide-y divide-ink/10 border-y border-ink/10 text-sm">
            {[
              ['Ingredients', product.ingredients],
              ['Allergens', product.allergens],
              ['Shelf life', `${product.shelfLifeDays} days from manufacture. Best-before date printed on the pack.`],
              ['Diet', '100% vegetarian'],
              ['Shipping', 'Ships from Ratlam in 1 working day. Free over ₹499.'],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[8rem_1fr] gap-4 py-4">
                <dt className="font-semibold">{k}</dt><dd className="text-ink/70">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16">
        <h2 className="font-display text-4xl">Reviews</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {reviews.map((r) => (
            <figure key={r.id} className="rounded-3xl bg-paper p-6 ring-1 ring-ink/10">
              <Stars value={r.rating} />
              <blockquote className="mt-3">{r.text}</blockquote>
              <figcaption className="mt-4 text-sm text-ink/60">{r.name}, {r.city} · Verified buyer</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-20">
        <h2 className="font-display text-4xl">You might also like</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.filter((p) => p.slug !== product.slug).slice(0, 3).map((p) => <ProductCard key={p.slug} product={p} />)}
        </div>
      </section>
    </div>
  )
}
