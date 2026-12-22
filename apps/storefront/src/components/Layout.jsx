import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useCart } from '../lib/cart.jsx'
import CartDrawer from './CartDrawer.jsx'
import { Marquee } from './bits.jsx'
import { useContent, useSettings } from '../lib/db.js'

const nav = [
  ['/shop', 'Shop'],
  ['/recipes', 'Recipes'],
  ['/our-story', 'Our story'],
  ['/stores', 'Find us'],
  ['/track-order', 'Track order'],
]

export default function Layout() {
  const cart = useCart()
  const [menu, setMenu] = useState(false)
  const { pathname } = useLocation()
  const dark = pathname === '/'
  const content = useContent()

  return (
    <div className="flex min-h-screen flex-col">
      <div className="bg-ink py-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-cream">
        <Marquee key={content.announcements.join('|')} items={content.announcements} />
      </div>
      <header className={`sticky top-0 z-40 border-b border-ink/10 backdrop-blur ${dark ? 'bg-cream/85' : 'bg-cream/90'}`}>
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link to="/" className="font-display text-2xl leading-none" onClick={() => setMenu(false)}>
            House of <em className="text-mirch">Malwa</em>
          </Link>
          <nav className="hidden gap-8 text-sm font-medium md:flex">
            {nav.map(([to, label]) => (
              <NavLink key={to} to={to} className={({ isActive }) => `hover:text-mirch ${isActive ? 'text-mirch' : ''}`}>{label}</NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <button onClick={() => cart.setOpen(true)} className="rounded-full bg-ink px-4 py-2 text-xs font-semibold uppercase tracking-widest text-cream hover:bg-mirch">
              Cart ({cart.count})
            </button>
            <button className="md:hidden" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
              <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8">
                {menu ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}
              </svg>
            </button>
          </div>
        </div>
        {menu && (
          <nav className="border-t border-ink/10 px-5 py-4 md:hidden">
            {nav.map(([to, label]) => (
              <NavLink key={to} to={to} onClick={() => setMenu(false)} className="block py-3 font-display text-2xl">{label}</NavLink>
            ))}
          </nav>
        )}
      </header>

      <main className="flex-1"><Outlet /></main>

      <Footer />
      <CartDrawer />
    </div>
  )
}

function Footer() {
  const [done, setDone] = useState(false)
  const settings = useSettings()
  return (
    <footer className="bg-ink text-cream">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className="font-display text-4xl">Stay in the loop</p>
          <p className="mt-2 text-cream/60">New flavours, festive boxes and recipes. No spam.</p>
          {done ? (
            <p className="mt-6 text-haldi">Thank you. You're on the list.</p>
          ) : (
            <form className="mt-6 flex max-w-sm gap-2" onSubmit={(e) => { e.preventDefault(); setDone(true) }}>
              <input required type="email" placeholder="Email address" aria-label="Email address"
                className="min-w-0 flex-1 rounded-full bg-cream/10 px-4 py-3 text-sm outline-none ring-1 ring-cream/20 placeholder:text-cream/40 focus:ring-haldi" />
              <button className="rounded-full bg-haldi px-5 text-sm font-semibold text-ink hover:bg-cream">Submit</button>
            </form>
          )}
        </div>
        <FooterCol title="Shop" links={[['/shop', 'All products'], ['/shop?category=classic', 'Classic'], ['/shop?category=spicy', 'Spicy'], ['/shop?category=gift', 'Gift boxes']]} />
        <FooterCol title="Eat" links={[['/recipes', 'Recipes'], ['/recipes/indori-poha', 'Indori Poha'], ['/recipes/sev-tamatar', 'Sev Tamatar']]} />
        <FooterCol title="Help" links={[['/track-order', 'Track order'], ['/faq', 'FAQ'], ['/stores', 'Find us'], ['/our-story', 'Our story'], ['/admin', 'Admin']]} />
      </div>
      <div className="overflow-hidden border-t border-cream/10">
        <p className="whitespace-nowrap py-6 text-center font-display text-[18vw] leading-none text-cream/5 select-none" aria-hidden>Ratlami Sev</p>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 pb-8 text-xs text-cream/50 md:flex-row md:justify-between">
        <p>© {new Date().getFullYear()} House of Malwa, Ratlam, Madhya Pradesh. FSSAI Lic. No. {settings.fssai || 'to be added'}.</p>
        <p>Demo storefront. Orders and payments are simulated.</p>
      </div>
    </footer>
  )
}

function FooterCol({ title, links }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-[0.25em] text-cream/50">{title}</p>
      <ul className="mt-4 space-y-2">
        {links.map(([to, label]) => (
          <li key={to}><Link to={to} className="hover:text-haldi">{label}</Link></li>
        ))}
      </ul>
    </div>
  )
}
