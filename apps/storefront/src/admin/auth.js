// Demo admin sign-in. Users, roles and passwords live in the demo database in
// this browser only, so this is NOT real security. In production the
// Authentication service issues a JWT and every service checks permissions.
import { useSyncExternalStore } from 'react'
import { db, useDb } from '../lib/db.js'

const KEY = 'hom-admin-session'
const subs = new Set()
const read = () => { try { return sessionStorage.getItem(KEY) } catch { return null } }
let sessionId = read()
const emit = () => subs.forEach((f) => f())

export function login(email, password) {
  const u = db.get().users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase() && x.password === password)
  if (!u) return 'Wrong email or password.'
  if (!u.active) return 'This account is disabled.'
  sessionId = u.id
  try { sessionStorage.setItem(KEY, u.id) } catch { /* ignore */ }
  db.update((s) => { s.users.find((x) => x.id === u.id).lastLogin = new Date().toISOString() }, { user: u, action: 'Signed in' })
  emit()
  return null
}

export function logout() {
  sessionId = null
  try { sessionStorage.removeItem(KEY) } catch { /* ignore */ }
  emit()
}

export function useAdmin() {
  const id = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => sessionId)
  const users = useDb((s) => s.users)
  const roles = useDb((s) => s.roles)
  const user = users.find((u) => u.id === id && u.active) || null
  const perms = user ? roles[user.role]?.perms || [] : []
  return { user, role: user ? roles[user.role] : null, can: (p) => perms.includes(p) }
}
