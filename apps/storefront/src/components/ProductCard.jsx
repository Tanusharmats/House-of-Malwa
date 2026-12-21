import { Link } from 'react-router-dom'
import Packet from './Packet.jsx'
import { Stars } from './bits.jsx'
import { rupees } from '../lib/format.js'
import { useCart } from '../lib/cart.jsx'

export default function ProductCard({ product }) {
  const cart = useCart()
  const from = product.variants[0]
  return (
    <article className="group flex flex-col rounded-3xl bg-paper p-5 ring-1 ring-ink/10 transition hover:-translate-y-1 hover:shadow-xl">
      <Link to={`/products/${product.slug}`} className="relative block">
        {product.bestseller && (
          <span className="absolute left-0 top-0 z-10 rounded-full bg-mirch px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-cream">Bestseller</span>
        )}
        <div className="flex aspect-square items-center justify-center rounded-2xl" style={{ background: product.colour + '22' }}>
          <Packet product={product} className="h-[78%] transition duration-500 group-hover:-rotate-3 group-hover:scale-105" />
        </div>
      </Link>
      <div className="mt-4 flex flex-1 flex-col">
        <div className="flex items-center gap-2 text-sm text-ink/70">
          <Stars value={product.rating} /> {product.rating} ({product.reviewsCount})
        </div>
        <h3 className="mt-1 font-display text-2xl">
          <Link to={`/products/${product.slug}`} className="hover:text-mirch">{product.name}</Link>
        </h3>
        <p className="mt-1 text-sm text-ink/70">{product.short}</p>
        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="text-sm">
            {product.variants.length > 1 ? 'From ' : ''}<strong className="text-lg">{rupees(from.price)}</strong>
          </span>
          <button
            onClick={() => cart.add(product.slug, from.sku)}
            className="rounded-full border border-ink px-4 py-2 text-xs font-semibold uppercase tracking-wider transition hover:bg-ink hover:text-cream"
          >
            Add {from.label}
          </button>
        </div>
      </div>
    </article>
  )
}
