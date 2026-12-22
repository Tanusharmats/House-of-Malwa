import { Link, useParams } from 'react-router-dom'
import { useDb } from '../lib/db.js'
import { rupees } from '../lib/format.js'
import { Button } from '../components/bits.jsx'

export default function OrderConfirmed() {
  const { orderNo } = useParams()
  const order = useDb((s) => s.orders.find((o) => o.orderNo === orderNo))
  if (!order) return <div className="px-5 py-24 text-center font-display text-4xl">Order not found</div>
  return (
    <div className="mx-auto max-w-2xl px-5 py-16 text-center md:py-24">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-leaf text-4xl text-cream">✓</div>
      <h1 className="mt-6 font-display text-5xl">Dhanyavaad, {order.customer.name.split(' ')[0]}!</h1>
      <p className="mt-4 text-ink/70">Your order <strong>{order.orderNo}</strong> is confirmed. We've sent the details to {order.customer.email}.</p>
      <div className="mt-10 rounded-3xl bg-paper p-6 text-left ring-1 ring-ink/10">
        {order.items.map((i) => (
          <div key={i.name + i.size} className="flex justify-between py-2 text-sm">
            <span>{i.name} · {i.size} × {i.qty}</span><span>{rupees(i.price * i.qty)}</span>
          </div>
        ))}
        <div className="mt-2 flex justify-between border-t border-ink/10 pt-4 font-display text-2xl"><span>Paid</span><span>{rupees(order.total)}</span></div>
      </div>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Button as={Link} to={`/track-order?order=${order.orderNo}&phone=${order.customer.phone}`}>Track order</Button>
        <Button as={Link} to="/shop" variant="outline">Keep shopping</Button>
      </div>
    </div>
  )
}
