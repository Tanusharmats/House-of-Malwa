import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../lib/cart.jsx'
import { rupees } from '../lib/format.js'
import Packet from './Packet.jsx'
import { Button } from './bits.jsx'

export default function CartDrawer() {
  const cart = useCart()
  const navigate = useNavigate()

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && cart.setOpen(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = cart.open ? 'hidden' : ''
    return () => document.removeEventListener('keydown', onKey)
  }, [cart.open])

  return (
    <div className={`fixed inset-0 z-50 transition-[visibility] duration-500 ${cart.open ? '' : 'pointer-events-none invisible'}`} aria-hidden={!cart.open}>
      <div
        onClick={() => cart.setOpen(false)}
        className={`absolute inset-0 bg-ink/50 transition-opacity duration-300 ${cart.open ? 'opacity-100' : 'opacity-0'}`}
      />
      <aside
        role="dialog"
        aria-label="Cart"
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-cream shadow-2xl transition-transform duration-500 ease-out ${cart.open ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <header className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
          <h2 className="font-display text-2xl">Cart ({cart.count})</h2>
          <button onClick={() => cart.setOpen(false)} className="text-sm uppercase tracking-widest hover:text-mirch">Close</button>
        </header>

        {cart.lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="font-display text-3xl">Your cart is empty</p>
            <p className="text-ink/60">A plate of poha is waiting for its sev.</p>
            <Button onClick={() => { cart.setOpen(false); navigate('/shop') }}>Shop sev</Button>
          </div>
        ) : (
          <>
            {cart.toFreeShipping > 0 ? (
              <p className="bg-haldi/30 px-6 py-2 text-sm">Add {rupees(cart.toFreeShipping)} more for free shipping</p>
            ) : (
              <p className="bg-leaf px-6 py-2 text-sm text-cream">You have free shipping</p>
            )}
            <ul className="flex-1 divide-y divide-ink/10 overflow-y-auto px-6">
              {cart.lines.map((l) => (
                <li key={l.slug + l.sku} className="flex gap-4 py-5">
                  <Link to={`/products/${l.slug}`} onClick={() => cart.setOpen(false)}
                    className="flex h-24 w-20 shrink-0 items-center justify-center rounded-xl" style={{ background: l.product.colour + '22' }}>
                    <Packet product={l.product} size={l.variant.label} className="h-20" />
                  </Link>
                  <div className="flex flex-1 flex-col">
                    <div className="flex justify-between gap-2">
                      <p className="font-display text-lg leading-tight">{l.product.name}</p>
                      <p className="font-semibold">{rupees(l.total)}</p>
                    </div>
                    <p className="text-sm text-ink/60">{l.variant.label}</p>
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-ink/30">
                        <button aria-label="Decrease" className="px-3 py-1" onClick={() => cart.setQty(l.slug, l.sku, l.qty - 1)}>−</button>
                        <span className="w-6 text-center text-sm">{l.qty}</span>
                        <button aria-label="Increase" className="px-3 py-1" disabled={l.qty >= l.variant.stock}
                          onClick={() => cart.setQty(l.slug, l.sku, l.qty + 1)}>+</button>
                      </div>
                      <button className="text-xs uppercase tracking-widest text-ink/50 hover:text-mirch" onClick={() => cart.remove(l.slug, l.sku)}>Remove</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <footer className="space-y-3 border-t border-ink/10 px-6 py-5">
              <div className="flex justify-between text-sm"><span>Subtotal</span><span>{rupees(cart.subtotal)}</span></div>
              <div className="flex justify-between text-sm"><span>Shipping</span><span>{cart.shipping ? rupees(cart.shipping) : 'Free'}</span></div>
              <div className="flex justify-between font-display text-xl"><span>Total</span><span>{rupees(cart.total)}</span></div>
              <p className="text-xs text-ink/50">Prices include {Math.round(cart.gstRate * 100)}% GST.</p>
              <Button className="w-full" onClick={() => { cart.setOpen(false); navigate('/checkout') }}>Checkout</Button>
            </footer>
          </>
        )}
      </aside>
    </div>
  )
}
