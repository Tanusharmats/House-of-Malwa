import { useState } from 'react'
import { db, PERMISSIONS, useDb } from '../../lib/db.js'
import { useAdmin } from '../auth.js'
import { Badge, Btn, Card, Field, inputCls, PageHead, Table, Toggle } from '../ui.jsx'

export default function Users() {
  const { user } = useAdmin()
  const users = useDb((s) => s.users)
  const roles = useDb((s) => s.roles)
  const [form, setForm] = useState(null)
  const [newRole, setNewRole] = useState('')
  const [error, setError] = useState('')

  const saveUser = (e) => {
    e.preventDefault()
    const email = form.email.trim().toLowerCase()
    if (users.some((u) => u.email === email && u.id !== form.id)) return setError('That email is already used.')
    db.update((s) => {
      if (form.id) Object.assign(s.users.find((u) => u.id === form.id), { ...form, email, password: form.password || s.users.find((u) => u.id === form.id).password })
      else s.users.push({ ...form, email, id: 'u' + Date.now(), active: true })
    }, { user, action: form.id ? 'Admin user updated' : 'Admin user added', detail: `${form.name} (${roles[form.role].name})` })
    setForm(null); setError('')
  }
  const setActive = (u, active) => db.update((s) => { s.users.find((x) => x.id === u.id).active = active }, { user, action: active ? 'Admin user enabled' : 'Admin user disabled', detail: u.name })
  const togglePerm = (roleId, perm) => db.update((s) => {
    const r = s.roles[roleId]
    r.perms = r.perms.includes(perm) ? r.perms.filter((p) => p !== perm) : [...r.perms, perm]
  }, { user, action: 'Role permissions changed', detail: `${roles[roleId].name}: ${perm}` })
  const addRole = (e) => {
    e.preventDefault()
    const id = newRole.toLowerCase().trim().replace(/[^a-z0-9]+/g, '_')
    if (!id || roles[id]) return
    db.update((s) => { s.roles[id] = { name: newRole.trim(), perms: ['dashboard.view'] } }, { user, action: 'Role created', detail: newRole })
    setNewRole('')
  }
  const deleteRole = (id) => db.update((s) => { delete s.roles[id] }, { user, action: 'Role deleted', detail: roles[id].name })

  return (
    <div className="space-y-6">
      <PageHead title="Users & roles" sub="Who can sign in to the admin panel, and what each role can do">
        <Btn onClick={() => { setForm({ name: '', email: '', password: '', role: 'support' }); setError('') }}>Add user</Btn>
      </PageHead>

      {form && (
        <Card title={form.id ? `Edit ${form.name}` : 'New admin user'}>
          <form onSubmit={saveUser} className="grid gap-3 sm:grid-cols-4 sm:items-end">
            <Field label="Name"><input id="u-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} /></Field>
            <Field label="Email"><input id="u-email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} /></Field>
            <Field label={form.id ? 'New password (optional)' : 'Password'}><input id="u-password" type="password" required={!form.id} minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={inputCls} /></Field>
            <Field label="Role"><select id="u-role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} disabled={form.id === user.id} className={inputCls}>{Object.entries(roles).map(([id, r]) => <option key={id} value={id}>{r.name}</option>)}</select></Field>
            {error && <p className="text-sm text-mirch sm:col-span-4">{error}</p>}
            <div className="flex gap-2 sm:col-span-4"><Btn>Save</Btn><Btn type="button" variant="light" onClick={() => setForm(null)}>Cancel</Btn></div>
          </form>
        </Card>
      )}

      <Card title="Admin users">
        <Table head={['User', 'Role', 'Last sign-in', 'Active', '']}>
          {users.map((u) => (
            <tr key={u.id}>
              <td className="px-3 py-2.5"><span className="font-medium">{u.name}</span> {u.id === user.id && <Badge tone="yellow">You</Badge>}<span className="block text-xs text-ink/50">{u.email}</span></td>
              <td className="px-3 py-2.5">{roles[u.role]?.name || <Badge tone="red">Missing role</Badge>}</td>
              <td className="px-3 py-2.5 text-ink/60">{u.lastLogin ? new Date(u.lastLogin).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'Never'}</td>
              <td className="px-3 py-2.5"><Toggle label="Active" checked={u.active} disabled={u.id === user.id} onChange={(v) => setActive(u, v)} /></td>
              <td className="px-3 py-2.5 text-right"><button className="text-sm text-mirch hover:underline" onClick={() => { setForm({ ...u, password: '' }); setError('') }}>Edit</button></td>
            </tr>
          ))}
        </Table>
      </Card>

      <Card title="Role permissions" action={
        <form onSubmit={addRole} className="flex gap-2"><input id="new-role" value={newRole} onChange={(e) => setNewRole(e.target.value)} placeholder="New role name" aria-label="New role name" className={`${inputCls} w-44`} /><Btn variant="light">Add role</Btn></form>
      }>
        <p className="-mt-2 mb-3 text-xs text-ink/60">Tick what each role may do. Changes apply at once to everyone with that role. Super admin always has everything.</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="text-xs text-ink/60">
                <th className="border-b border-ink/10 px-3 py-2 text-left font-medium">Permission</th>
                {Object.entries(roles).map(([id, r]) => (
                  <th key={id} className="border-b border-ink/10 px-3 py-2 text-center font-medium">
                    {r.name}
                    {!r.locked && !users.some((u) => u.role === id) && <button className="ml-1 text-mirch" aria-label={`Delete role ${r.name}`} onClick={() => deleteRole(id)}>✕</button>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {PERMISSIONS.map(([p, label]) => (
                <tr key={p}>
                  <td className="px-3 py-2">{label}<span className="block font-mono text-[11px] text-ink/40">{p}</span></td>
                  {Object.entries(roles).map(([id, r]) => (
                    <td key={id} className="px-3 py-2 text-center">
                      <input type="checkbox" aria-label={`${r.name}: ${label}`} checked={r.perms.includes(p)} disabled={r.locked} onChange={() => togglePerm(id, p)} className="h-4 w-4 accent-ink" />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
