// Demo "database" for the storefront and admin panel, kept in localStorage.
// Every change notifies subscribers (and other open tabs), so edits made in the
// admin panel show up on the storefront straight away. In production each
// collection belongs to its microservice (Product, Order, Inventory, CMS, ...).
import { useSyncExternalStore } from 'react'
import { categories, products, reviews, faqs, stores, FREE_SHIPPING_PAISE, SHIPPING_PAISE, GST_RATE } from '../data/catalog.js'

const KEY = 'hom-db-v2'
const subs = new Set()

export const ORDER_STATUSES = [
  { id: 'placed', label: 'Order placed' },
  { id: 'paid', label: 'Payment confirmed' },
  { id: 'packed', label: 'Packed' },
  { id: 'shipped', label: 'Shipped' },
  { id: 'out_for_delivery', label: 'Out for delivery' },
  { id: 'delivered', label: 'Delivered' },
]
export const END_STATUSES = [
  { id: 'cancelled', label: 'Cancelled' },
  { id: 'refunded', label: 'Refunded' },
]
export const statusLabel = (id) => [...ORDER_STATUSES, ...END_STATUSES].find((s) => s.id === id)?.label || id

export const PERMISSIONS = [
  ['dashboard.view', 'View dashboard'],
  ['reports.export', 'Export reports (CSV)'],
  ['orders.view', 'View orders'],
  ['orders.manage', 'Update order status, cancel, refund'],
  ['products.view', 'View products'],
  ['products.manage', 'Create, edit, delete products and prices'],
  ['categories.manage', 'Manage categories'],
  ['inventory.manage', 'Adjust stock'],
  ['customers.view', 'View customers'],
  ['reviews.moderate', 'Approve and hide reviews'],
  ['content.manage', 'Edit homepage and announcements'],
  ['settings.manage', 'Store settings (shipping, GST)'],
  ['users.manage', 'Manage admin users and roles'],
  ['audit.view', 'View audit log'],
]

export const WIDGETS = [
  ['kpis', 'Key figures'],
  ['revenue', 'Revenue over time'],
  ['status', 'Orders by status'],
  ['topProducts', 'Top products'],
  ['sizes', 'Sales by packet size'],
  ['states', 'Sales by state'],
  ['lowStock', 'Low stock'],
  ['recent', 'Recent orders'],
]

// ---------- seed ----------
function rng(seed) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

const FIRST = ['Aarav', 'Priya', 'Rohan', 'Ananya', 'Vikram', 'Sneha', 'Arjun', 'Kavya', 'Rahul', 'Meera', 'Ishaan', 'Pooja', 'Karan', 'Neha', 'Aditya', 'Fatima', 'Siddharth', 'Riya', 'Manish', 'Divya']
const LAST = ['Sharma', 'Patel', 'Jain', 'Verma', 'Gupta', 'Agrawal', 'Khan', 'Mehta', 'Joshi', 'Iyer', 'Rao', 'Singh', 'Choudhary', 'Malviya']
const PLACES = [['Indore', 'Madhya Pradesh', '452001'], ['Bhopal', 'Madhya Pradesh', '462001'], ['Ratlam', 'Madhya Pradesh', '457001'], ['Mumbai', 'Maharashtra', '400001'], ['Pune', 'Maharashtra', '411001'], ['Ahmedabad', 'Gujarat', '380001'], ['Jaipur', 'Rajasthan', '302001'], ['Delhi', 'Delhi', '110001'], ['Bengaluru', 'Karnataka', '560001'], ['Hyderabad', 'Telangana', '500001'], ['Kolkata', 'West Bengal', '700001'], ['Lucknow', 'Uttar Pradesh', '226001']]

function seedOrders(prods, settings) {
  const r = rng(42)
  const pick = (a) => a[Math.floor(r() * a.length)]
  const customers = Array.from({ length: 70 }, (_, i) => {
    const [city, state, pincode] = pick(PLACES)
    const first = pick(FIRST), last = pick(LAST)
    return { name: `${first} ${last}`, email: `${first}.${last}${i}@example.com`.toLowerCase(), phone: String(9000000000 + Math.floor(r() * 999999999)), address: `${10 + i} Main Road`, city, state, pincode }
  })
  const orders = []
  const now = Date.now()
  const DAY = 86400000
  let n = 10000
  for (let d = 89; d >= 0; d--) {
    const count = Math.floor(1 + r() * 4 + (90 - d) / 30 + (d % 7 === 0 || d % 7 === 6 ? 2 : 0))
    for (let k = 0; k < count; k++) {
      const created = now - d * DAY - Math.floor(r() * 12) * 3600000
      const lines = Array.from({ length: 1 + Math.floor(r() * 3) }, () => {
        const p = pick(prods), v = pick(p.variants)
        return { slug: p.slug, sku: v.sku, name: p.name, size: v.label, qty: 1 + Math.floor(r() * 3), price: v.price }
      })
      const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0)
      const shipping = subtotal >= settings.freeShippingPaise ? 0 : settings.shippingPaise
      const age = (now - created) / DAY
      let status = age > 7 ? 'delivered' : age > 5 ? 'out_for_delivery' : age > 3 ? 'shipped' : age > 1 ? 'packed' : 'paid'
      const x = r()
      if (age > 2 && x < 0.04) status = 'cancelled'
      else if (age > 8 && x < 0.07) status = 'refunded'
      const flow = ORDER_STATUSES.map((s) => s.id)
      const upto = ['cancelled', 'refunded'].includes(status) ? 1 : flow.indexOf(status)
      const history = flow.slice(0, upto + 1).map((s, i) => ({ status: s, at: new Date(created + i * DAY * 0.9 + (i ? 3600000 : 0)).toISOString(), by: i < 2 ? 'system' : 'Store team' }))
      if (status === 'cancelled' || status === 'refunded') history.push({ status, at: new Date(created + DAY * 1.5).toISOString(), by: 'Store team' })
      orders.push({
        orderNo: 'HOM' + n++, createdAt: new Date(created).toISOString(), customer: pick(customers), items: lines,
        subtotal, shipping, total: subtotal + shipping, paymentMethod: pick(['upi', 'upi', 'upi', 'card', 'netbanking']), status, history,
        courier: upto >= 3 ? 'Shiprocket' : '', awb: upto >= 3 ? 'SR' + Math.floor(1e9 + r() * 9e9) : '',
      })
    }
  }
  return orders.reverse()
}

function seed() {
  const settings = {
    storeName: 'House of Malwa', freeShippingPaise: FREE_SHIPPING_PAISE, shippingPaise: SHIPPING_PAISE, gstRate: GST_RATE,
    lowStockThreshold: 10, fssai: '', gstin: '', supportEmail: 'hello@houseofmalwa.in', supportPhone: '+91 90000 00000',
  }
  const prods = products.map((p) => ({ ...p, status: 'active', variants: p.variants.map((v) => ({ ...v })) }))
  const now = Date.now()
  return {
    version: 2,
    settings,
    content: {
      announcements: ['Free shipping over ₹499', 'Made in Ratlam, Madhya Pradesh', 'Fried fresh, packed sealed', 'Ships across India', 'Demo store: no real orders'],
      heroKicker: 'From Ratlam, Madhya Pradesh',
      heroTitle: 'Sev is',
      heroAccent: 'back.',
      heroText: 'Clove, black pepper and besan, pressed and fried the Ratlami way. Crisp enough to hear, spiced enough to remember.',
      heroProduct: 'classic-ratlami-sev',
    },
    categories: categories.map((c) => ({ ...c })),
    products: prods,
    reviews: [
      ...products.flatMap((p, i) => reviews.map((rv, j) => ({ id: `rv-${i}-${j}`, productSlug: p.slug, ...rv, status: 'approved', createdAt: new Date(now - (i * 3 + j + 2) * 86400000).toISOString() }))),
      { id: 'rv-p1', productSlug: 'lehsun-sev', name: 'Nikhil R.', city: 'Nagpur', rating: 3, text: 'Good taste but the 500 g was out of stock for a week.', status: 'pending', createdAt: new Date(now - 3600000 * 5).toISOString() },
      { id: 'rv-p2', productSlug: 'teekhi-ratlami-sev', name: 'Sana Q.', city: 'Surat', rating: 5, text: 'Spicy enough to make me cry. Perfect.', status: 'pending', createdAt: new Date(now - 3600000 * 20).toISOString() },
    ],
    faqs: faqs.map((f) => ({ ...f })),
    stores: stores.map((s) => ({ ...s })),
    orders: seedOrders(prods, settings),
    roles: {
      super_admin: { name: 'Super admin', perms: PERMISSIONS.map(([p]) => p), locked: true },
      manager: { name: 'Store manager', perms: ['dashboard.view', 'reports.export', 'orders.view', 'orders.manage', 'products.view', 'products.manage', 'categories.manage', 'inventory.manage', 'customers.view', 'reviews.moderate', 'content.manage'] },
      support: { name: 'Customer support', perms: ['dashboard.view', 'orders.view', 'orders.manage', 'customers.view', 'reviews.moderate', 'products.view'] },
    },
    users: [
      { id: 'u1', name: 'Owner', email: 'admin@houseofmalwa.in', password: 'admin123', role: 'super_admin', active: true },
      { id: 'u2', name: 'Store Manager', email: 'manager@houseofmalwa.in', password: 'manager123', role: 'manager', active: true },
      { id: 'u3', name: 'Support Desk', email: 'support@houseofmalwa.in', password: 'support123', role: 'support', active: true },
    ],
    audit: [],
    dashboards: {},
  }
}

// ---------- store ----------
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.version === 2) return s } catch { /* ignore */ }
  return null
}
let state = load() || seed()
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* storage full or blocked */ } }
persist()

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) { const s = load(); if (s) { state = s; subs.forEach((f) => f()) } }
  })
}

export const db = {
  get: () => state,
  subscribe(fn) { subs.add(fn); return () => subs.delete(fn) },
  // update(draft => { ...mutate a copy... }, { user, action, detail })
  update(fn, audit) {
    const next = structuredClone(state)
    fn(next)
    if (audit) next.audit.unshift({ at: new Date().toISOString(), user: audit.user?.name || 'system', action: audit.action, detail: audit.detail || '' })
    next.audit = next.audit.slice(0, 500)
    state = next
    persist()
    subs.forEach((f) => f())
  },
  reset() { state = seed(); persist(); subs.forEach((f) => f()) },
}

export function useDb(selector) {
  return useSyncExternalStore(db.subscribe, () => selector(state))
}

// ---------- storefront helpers ----------
export const useProducts = () => useDb((s) => s.products)
export const useSettings = () => useDb((s) => s.settings)
export const useContent = () => useDb((s) => s.content)
export const useCategories = () => useDb((s) => s.categories)
export const getProduct = (slug) => state.products.find((p) => p.slug === slug)
export const activeProducts = (list) => list.filter((p) => p.status === 'active')

export function createOrder({ customer, lines, subtotal, shipping, total, paymentMethod }) {
  const orderNo = 'HOM' + Date.now().toString().slice(-8)
  const at = new Date().toISOString()
  const order = {
    orderNo, createdAt: at, customer, paymentMethod,
    items: lines.map((l) => ({ slug: l.slug, sku: l.sku, name: l.product.name, size: l.variant.label, qty: l.qty, price: l.variant.price })),
    subtotal, shipping, total, status: 'paid', courier: '', awb: '',
    history: [{ status: 'placed', at, by: 'customer' }, { status: 'paid', at, by: 'payment gateway' }],
  }
  db.update((s) => {
    s.orders.unshift(order)
    for (const i of order.items) {
      const v = s.products.find((p) => p.slug === i.slug)?.variants.find((v) => v.sku === i.sku)
      if (v) v.stock = Math.max(0, v.stock - i.qty)
    }
  }, { user: { name: customer.name }, action: 'Order placed', detail: orderNo })
  return order
}

export const getOrder = (orderNo) => state.orders.find((o) => o.orderNo === orderNo?.trim().toUpperCase())
