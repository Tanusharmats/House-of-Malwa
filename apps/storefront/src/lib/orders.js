// Demo orders kept in localStorage. In production: Order, Payment and Notification services.
const KEY = 'hom-orders-v1'
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } }

export const STATUSES = ['Order placed', 'Payment confirmed', 'Packed', 'Shipped', 'Out for delivery', 'Delivered']

export function createOrder({ customer, lines, subtotal, shipping, total, paymentMethod }) {
  const orderNo = 'HOM' + Date.now().toString().slice(-8)
  const order = {
    orderNo,
    createdAt: new Date().toISOString(),
    customer,
    paymentMethod,
    items: lines.map((l) => ({ name: l.product.name, size: l.variant.label, qty: l.qty, price: l.variant.price })),
    subtotal, shipping, total,
  }
  const all = read()
  all[orderNo] = order
  localStorage.setItem(KEY, JSON.stringify(all))
  return order
}

export const getOrder = (orderNo) => read()[orderNo?.trim().toUpperCase()]

// Demo timeline: the order advances one step every two minutes so tracking can be seen moving.
export function orderProgress(order) {
  const mins = (Date.now() - new Date(order.createdAt).getTime()) / 60000
  const step = Math.min(STATUSES.length - 1, 1 + Math.floor(mins / 2))
  return STATUSES.map((label, i) => ({
    label,
    done: i <= step,
    at: i <= step ? new Date(new Date(order.createdAt).getTime() + Math.max(0, i - 1) * 120000) : null,
  }))
}
