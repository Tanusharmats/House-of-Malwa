import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { getProduct, FREE_SHIPPING_PAISE, SHIPPING_PAISE, GST_RATE } from '../data/catalog.js'

// Demo cart kept in localStorage. In production this calls the Cart service (Redis-backed).
const CartContext = createContext(null)
const KEY = 'hom-cart-v1'

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] }
  })
  const [open, setOpen] = useState(false)

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(items)) }, [items])

  const api = useMemo(() => {
    const lines = items
      .map((i) => {
        const product = getProduct(i.slug)
        const variant = product?.variants.find((v) => v.sku === i.sku)
        return product && variant ? { ...i, product, variant, total: variant.price * i.qty } : null
      })
      .filter(Boolean)
    const subtotal = lines.reduce((s, l) => s + l.total, 0)
    const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_PAISE ? 0 : SHIPPING_PAISE
    const gstIncluded = Math.round(subtotal - subtotal / (1 + GST_RATE))
    const count = lines.reduce((s, l) => s + l.qty, 0)

    const setQty = (slug, sku, qty) =>
      setItems((prev) =>
        qty <= 0
          ? prev.filter((i) => !(i.slug === slug && i.sku === sku))
          : prev.map((i) => (i.slug === slug && i.sku === sku ? { ...i, qty } : i)),
      )

    return {
      lines, subtotal, shipping, gstIncluded, total: subtotal + shipping, count, open,
      setOpen,
      add(slug, sku, qty = 1) {
        setItems((prev) => {
          const found = prev.find((i) => i.slug === slug && i.sku === sku)
          return found
            ? prev.map((i) => (i === found ? { ...i, qty: i.qty + qty } : i))
            : [...prev, { slug, sku, qty }]
        })
        setOpen(true)
      },
      setQty,
      remove: (slug, sku) => setQty(slug, sku, 0),
      clear: () => setItems([]),
      toFreeShipping: Math.max(0, FREE_SHIPPING_PAISE - subtotal),
    }
  }, [items, open])

  return <CartContext.Provider value={api}>{children}</CartContext.Provider>
}

export const useCart = () => useContext(CartContext)
