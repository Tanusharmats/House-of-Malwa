import { useState } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { logout, useAdmin } from './auth.js'
import { useDb } from '../lib/db.js'
import { cx, NoAccess } from './ui.jsx'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Orders from './pages/Orders.jsx'
import OrderDetail from './pages/OrderDetail.jsx'
import Products from './pages/Products.jsx'
import ProductEdit from './pages/ProductEdit.jsx'
import Categories from './pages/Categories.jsx'
import Inventory from './pages/Inventory.jsx'
import Customers from './pages/Customers.jsx'
import Reviews from './pages/Reviews.jsx'
import Content from './pages/Content.jsx'
import Users from './pages/Users.jsx'
import Settings from './pages/Settings.jsx'
import Audit from './pages/Audit.jsx'

const NAV = [
  ['', 'Dashboard', 'dashboard.view'],
  ['orders', 'Orders', 'orders.view'],
  ['products', 'Products', 'products.view'],
  ['categories', 'Categories', 'categories.manage'],
  ['inventory', 'Inventory', 'inventory.manage'],
  ['customers', 'Customers', 'customers.view'],
  ['reviews', 'Reviews', 'reviews.moderate'],
  ['content', 'Site content', 'content.manage'],
  ['users', 'Users & roles', 'users.manage'],
  ['settings', 'Settings', 'settings.manage'],
  ['audit', 'Audit log', 'audit.view'],
]

function Guard({ perm, children }) {
  const { can } = useAdmin()
  return can(perm) ? children : <NoAccess />
}

export default function AdminApp() {
  const { user, role, can } = useAdmin()
  const [menu, setMenu] = useState(false)
  const { pathname } = useLocation()
  const pendingReviews = useDb((s) => s.reviews).filter((r) => r.status === 'pending').length
  const toShip = useDb((s) => s.orders).filter((o) => o.status === 'paid' || o.status === 'packed').length

  if (!user) return pathname.endsWith('/login') ? <Login /> : <Navigate to="/admin/login" replace />
  if (pathname.endsWith('/login')) return <Navigate to="/admin" replace />

  const counts = { orders: toShip, reviews: pendingReviews }
  const nav = NAV.filter(([, , p]) => can(p))

  return (
    <div className="min-h-screen bg-[#f4f1ea] text-ink lg:grid lg:grid-cols-[240px_1fr]">
      <aside className={cx('bg-ink text-cream lg:sticky lg:top-0 lg:block lg:h-screen lg:overflow-y-auto', menu ? 'block' : 'hidden')}>
        <div className="hidden px-6 py-6 lg:block">
          <Link to="/admin" className="font-display text-2xl">House of <em className="text-haldi">Malwa</em></Link>
          <p className="mt-1 text-xs text-cream/50">Admin</p>
        </div>
        <nav className="px-3 pb-6">
          {nav.map(([to, label]) => (
            <NavLink key={to} to={`/admin${to ? '/' + to : ''}`} end={to === ''} onClick={() => setMenu(false)}
              className={({ isActive }) => cx('flex items-center justify-between rounded-lg px-3 py-2 text-sm transition', isActive ? 'bg-cream/10 text-haldi' : 'text-cream/75 hover:bg-cream/5 hover:text-cream')}>
              {label}
              {counts[to] > 0 && <span className="rounded-full bg-haldi px-2 text-xs font-semibold text-ink">{counts[to]}</span>}
            </NavLink>
          ))}
          <div className="mt-6 border-t border-cream/10 pt-4">
            <Link to="/" className="block rounded-lg px-3 py-2 text-sm text-cream/75 hover:text-cream">View store ↗</Link>
          </div>
        </nav>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-ink/10 bg-[#f4f1ea]/90 px-4 py-3 backdrop-blur md:px-8">
          <div className="flex items-center gap-3">
            <button className="rounded-lg p-1 ring-1 ring-ink/15 lg:hidden" aria-label="Menu" onClick={() => setMenu(!menu)}>
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
            </button>
            <span className="font-display text-xl lg:hidden">Admin</span>
            <span className="hidden items-center gap-2 text-xs text-ink/60 sm:flex"><span className="h-2 w-2 animate-pulse rounded-full bg-leaf" />Live: updates as orders come in</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right text-sm leading-tight">
              <p className="font-medium">{user.name}</p>
              <p className="text-xs text-ink/50">{role?.name}</p>
            </div>
            <button onClick={logout} className="rounded-lg px-3 py-1.5 text-sm ring-1 ring-ink/15 hover:ring-ink/40">Sign out</button>
          </div>
        </header>
        <main className="px-4 py-6 md:px-8 md:py-8">
          <Routes>
            <Route index element={<Guard perm="dashboard.view"><Dashboard /></Guard>} />
            <Route path="orders" element={<Guard perm="orders.view"><Orders /></Guard>} />
            <Route path="orders/:orderNo" element={<Guard perm="orders.view"><OrderDetail /></Guard>} />
            <Route path="products" element={<Guard perm="products.view"><Products /></Guard>} />
            <Route path="products/:slug" element={<Guard perm="products.view"><ProductEdit /></Guard>} />
            <Route path="categories" element={<Guard perm="categories.manage"><Categories /></Guard>} />
            <Route path="inventory" element={<Guard perm="inventory.manage"><Inventory /></Guard>} />
            <Route path="customers" element={<Guard perm="customers.view"><Customers /></Guard>} />
            <Route path="reviews" element={<Guard perm="reviews.moderate"><Reviews /></Guard>} />
            <Route path="content" element={<Guard perm="content.manage"><Content /></Guard>} />
            <Route path="users" element={<Guard perm="users.manage"><Users /></Guard>} />
            <Route path="settings" element={<Guard perm="settings.manage"><Settings /></Guard>} />
            <Route path="audit" element={<Guard perm="audit.view"><Audit /></Guard>} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}
