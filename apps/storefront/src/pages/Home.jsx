import { Link } from 'react-router-dom'
import { recipes } from '../data/catalog.js'
import { activeProducts, useContent, useDb, useProducts } from '../lib/db.js'
import Packet from '../components/Packet.jsx'
import ProductModel from '../components/pack3d/index.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { Button, Marquee, Stars } from '../components/bits.jsx'
import { useReveal } from '../lib/useReveal.js'
import { useCart } from '../lib/cart.jsx'
import { rupees } from '../lib/format.js'

export default function Home() {
  const ref = useReveal()
  const cart = useCart()
  const content = useContent()
  const products = activeProducts(useProducts())
  const allReviews = useDb((s) => s.reviews)
  const reviews = allReviews.filter((r) => r.status === 'approved' && r.rating >= 4).slice(0, 3)
  const hero = products.find((p) => p.slug === content.heroProduct) || products[0]
  if (!hero) return null
  return (
    <div ref={ref}>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-10 md:grid-cols-2 md:pb-24 md:pt-16">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-mirch">{content.heroKicker}</p>
            <h1 className="mt-4 font-display text-[clamp(3.2rem,9vw,7.5rem)] leading-[0.9] tracking-tight">
              {content.heroTitle} <em className="text-mirch">{content.heroAccent}</em>
            </h1>
            <p className="mt-6 max-w-md text-lg text-ink/70">{content.heroText}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button as={Link} to="/shop">Shop sev</Button>
              <Button as={Link} to="/our-story" variant="outline">Our story</Button>
            </div>
          </div>
          <div className="relative flex justify-center">
            <div className="absolute inset-0 m-auto aspect-square w-[85%] rounded-full bg-mirch" />
            <div className="absolute inset-0 m-auto aspect-square w-[85%] animate-[spin_40s_linear_infinite] rounded-full border-2 border-dashed border-cream/40" />
            <ProductModel product={hero} size="500 g" className="relative aspect-square w-full" fallbackClassName="w-[58%] -rotate-6 drop-shadow-2xl" />
            <p className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 text-[11px] uppercase tracking-[0.25em] text-ink/50">Drag to turn</p>
          </div>
        </div>
      </section>

      <div className="border-y border-ink bg-haldi py-5 font-display text-3xl md:text-5xl">
        <Marquee items={['Ratlami Sev', 'Laung aur kaali mirch', 'Fried in groundnut oil', 'Small batches', 'Malwa ka swaad']} />
      </div>

      {/* Three pillars */}
      <section className="mx-auto max-w-7xl px-5 py-20 md:py-28">
        <h2 className="reveal max-w-3xl font-display text-4xl leading-tight md:text-6xl">
          Three things make it <em className="text-mirch">Ratlami.</em>
        </h2>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {[
            ['01', 'Single origin', 'Made in Ratlam, where sev has been a way of life for over a century. Our besan comes from Malwa chana.'],
            ['02', 'The masala', 'Freshly ground clove and black pepper. That warm, peppery finish is what sets Ratlami Sev apart.'],
            ['03', 'Nothing extra', 'No preservatives, no colours, no palm oil. Fried in groundnut oil and sealed the same day.'],
          ].map(([n, t, d], i) => (
            <div key={n} className="reveal rounded-3xl border border-ink/15 bg-paper p-8" style={{ transitionDelay: `${i * 120}ms` }}>
              <p className="font-display text-6xl text-haldi">{n}</p>
              <h3 className="mt-6 font-display text-3xl">{t}</h3>
              <p className="mt-3 text-ink/70">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured product, Esther-style single hero product block */}
      <section className="bg-ink text-cream">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-20 md:grid-cols-2 md:py-28">
          <div className="reveal flex justify-center rounded-[2.5rem] bg-cream/5 py-12">
            <Packet product={hero} size="1 kg" className="w-[55%] drop-shadow-2xl" />
          </div>
          <div className="reveal">
            <div className="flex items-center gap-2 text-sm text-cream/70"><Stars value={hero.rating} /> {hero.rating} from {hero.reviewsCount} reviews</div>
            <h2 className="mt-3 font-display text-5xl md:text-6xl">{hero.name}</h2>
            <p className="mt-4 max-w-lg text-cream/70">{hero.description}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {hero.variants.map((v) => (
                <button key={v.sku} onClick={() => cart.add(hero.slug, v.sku)}
                  className="rounded-2xl border border-cream/30 px-5 py-3 text-left transition hover:border-haldi hover:bg-haldi hover:text-ink">
                  <span className="block text-xs uppercase tracking-widest opacity-70">{v.label}</span>
                  <span className="font-display text-2xl">{rupees(v.price)}</span>
                </button>
              ))}
            </div>
            <Link to={`/products/${hero.slug}`} className="mt-6 inline-block text-sm uppercase tracking-widest text-haldi underline-offset-4 hover:underline">
              View details
            </Link>
          </div>
        </div>
      </section>

      {/* Range */}
      <section className="mx-auto max-w-7xl px-5 py-20 md:py-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="reveal font-display text-4xl md:text-6xl">The range</h2>
          <Link to="/shop" className="text-sm uppercase tracking-widest hover:text-mirch">Shop all →</Link>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.slice(0, 4).map((p) => <ProductCard key={p.slug} product={p} />)}
        </div>
      </section>

      {/* Recipes */}
      <section className="bg-haldi">
        <div className="mx-auto max-w-7xl px-5 py-20 md:py-28">
          <p className="text-xs font-semibold uppercase tracking-[0.3em]">For sev veterans and newbies alike</p>
          <h2 className="reveal mt-3 max-w-2xl font-display text-4xl md:text-6xl">Eat it from the pack, or put it on everything.</h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {recipes.map((r, i) => (
              <Link key={r.slug} to={`/recipes/${r.slug}`}
                className="reveal group rounded-3xl bg-cream p-8 transition hover:-translate-y-1 hover:bg-ink hover:text-cream"
                style={{ transitionDelay: `${i * 100}ms` }}>
                <p className="text-xs uppercase tracking-widest opacity-60">{r.time} · serves {r.serves}</p>
                <h3 className="mt-4 font-display text-3xl">{r.title}</h3>
                <p className="mt-3 opacity-70">{r.blurb}</p>
                <p className="mt-6 text-sm font-semibold uppercase tracking-widest">Get the recipe →</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="mx-auto max-w-7xl px-5 py-20 md:py-28">
        <h2 className="reveal font-display text-4xl md:text-6xl">What Malwa misses</h2>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {reviews.map((r) => (
            <figure key={r.id} className="reveal rounded-3xl border border-ink/15 p-8">
              <Stars value={r.rating} />
              <blockquote className="mt-4 font-display text-2xl leading-snug">“{r.text}”</blockquote>
              <figcaption className="mt-6 text-sm text-ink/60">{r.name}, {r.city}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Who is Malwa */}
      <section className="border-t border-ink/10 bg-paper">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 md:grid-cols-2 md:py-28">
          <h2 className="reveal font-display text-5xl leading-none md:text-7xl">Always crunchy.<br /><em className="text-mirch">Never ending.</em></h2>
          <ol className="space-y-8">
            {[
              'Malwa is the plateau of western Madhya Pradesh: Indore, Ujjain, Ratlam. Its food is generous, spiced and made to share.',
              'In Ratlam, sev is not a side. It goes on poha at breakfast, in sabzi at lunch and with chai in the evening.',
              'House of Malwa brings that pack to your door, wherever in India you are.',
            ].map((t, i) => (
              <li key={i} className="reveal flex gap-6">
                <span className="font-display text-3xl text-haldi">0{i + 1}</span>
                <p className="text-lg text-ink/80">{t}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  )
}
