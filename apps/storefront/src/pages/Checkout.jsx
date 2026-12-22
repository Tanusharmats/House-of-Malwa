import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../lib/cart.jsx'
import { createOrder } from '../lib/db.js'
import { rupees } from '../lib/format.js'
import { Button } from '../components/bits.jsx'

const field = 'w-full rounded-xl bg-paper px-4 py-3 ring-1 ring-ink/20 outline-none focus:ring-2 focus:ring-ink'

export default function Checkout() {
  const cart = useCart()
  const navigate = useNavigate()
  const [paying, setPaying] = useState(false)
  const [method, setMethod] = useState('upi')

  if (!cart.lines.length) {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="font-display text-5xl">Nothing to check out</h1>
        <p className="mt-4 text-ink/60">Add a pack or two first.</p>
        <Button as={Link} to="/shop" className="mt-8">Shop sev</Button>
      </div>
    )
  }

  const submit = (e) => {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget))
    setPaying(true)
    // Demo: simulates the Payment service and gateway round trip.
    setTimeout(() => {
      const order = createOrder({
        customer: data, lines: cart.lines, subtotal: cart.subtotal, shipping: cart.shipping, total: cart.total, paymentMethod: method,
      })
      cart.clear()
      navigate(`/order/${order.orderNo}`)
    }, 1600)
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 md:py-16">
      <h1 className="font-display text-5xl md:text-6xl">Checkout</h1>
      <form onSubmit={submit} className="mt-10 grid gap-12 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-10">
          <section>
            <h2 className="font-display text-2xl">Contact</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <input name="name" required placeholder="Full name" aria-label="Full name" className={field} />
              <input name="phone" required pattern="[6-9][0-9]{9}" title="10-digit mobile number" placeholder="Mobile number" aria-label="Mobile number" inputMode="numeric" className={field} />
              <input name="email" type="email" required placeholder="Email" aria-label="Email" className={`${field} sm:col-span-2`} />
            </div>
          </section>
          <section>
            <h2 className="font-display text-2xl">Delivery address</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <input name="address" required placeholder="House, street, area" aria-label="Address" className={`${field} sm:col-span-2`} />
              <input name="city" required placeholder="City" aria-label="City" className={field} />
              <input name="pincode" required pattern="[1-9][0-9]{5}" title="6-digit pincode" placeholder="Pincode" aria-label="Pincode" inputMode="numeric" className={field} />
              <select name="state" required defaultValue="" aria-label="State" className={`${field} sm:col-span-2`}>
                <option value="" disabled>State</option>
                {['Madhya Pradesh', 'Maharashtra', 'Gujarat', 'Rajasthan', 'Delhi', 'Karnataka', 'Uttar Pradesh', 'Telangana', 'Tamil Nadu', 'West Bengal', 'Other'].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </section>
          <section>
            <h2 className="font-display text-2xl">Payment</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[['upi', 'UPI'], ['card', 'Card'], ['netbanking', 'Netbanking']].map(([v, l]) => (
                <label key={v} className={`cursor-pointer rounded-xl px-4 py-4 text-center ring-1 transition ${method === v ? 'bg-ink text-cream ring-ink' : 'bg-paper ring-ink/20'}`}>
                  <input type="radio" name="method" value={v} checked={method === v} onChange={() => setMethod(v)} className="sr-only" />
                  {l}
                </label>
              ))}
            </div>
            <p className="mt-3 text-sm text-ink/60">Demo mode: no money is taken. In production this opens the payment gateway.</p>
          </section>
        </div>

        <aside className="h-fit rounded-3xl bg-paper p-6 ring-1 ring-ink/10 lg:sticky lg:top-24">
          <h2 className="font-display text-2xl">Your order</h2>
          <ul className="mt-4 divide-y divide-ink/10">
            {cart.lines.map((l) => (
              <li key={l.slug + l.sku} className="flex justify-between gap-4 py-3 text-sm">
                <span>{l.product.name} · {l.variant.label} × {l.qty}</span>
                <span className="shrink-0">{rupees(l.total)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 space-y-2 border-t border-ink/10 pt-4 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{rupees(cart.subtotal)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span>{cart.shipping ? rupees(cart.shipping) : 'Free'}</span></div>
            <div className="flex justify-between text-ink/60"><span>Includes GST ({Math.round(cart.gstRate * 100)}%)</span><span>{rupees(cart.gstIncluded)}</span></div>
            <div className="flex justify-between pt-2 font-display text-2xl"><span>Total</span><span>{rupees(cart.total)}</span></div>
          </div>
          <Button className="mt-6 w-full" disabled={paying}>{paying ? 'Processing payment…' : `Pay ${rupees(cart.total)}`}</Button>
        </aside>
      </form>
    </div>
  )
}
