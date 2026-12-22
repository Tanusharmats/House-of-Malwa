import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { login } from '../auth.js'
import { Btn, Field, inputCls } from '../ui.jsx'

const DEMO = [
  ['Super admin', 'admin@houseofmalwa.in', 'admin123'],
  ['Store manager', 'manager@houseofmalwa.in', 'manager123'],
  ['Support', 'support@houseofmalwa.in', 'support123'],
]

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const submit = (e) => {
    e.preventDefault()
    const err = login(email, password)
    if (err) setError(err); else navigate('/admin')
  }
  return (
    <div className="grid min-h-screen bg-ink lg:grid-cols-2">
      <div className="hidden flex-col justify-between p-12 text-cream lg:flex">
        <p className="font-display text-3xl">House of <em className="text-haldi">Malwa</em></p>
        <p className="font-display text-6xl leading-none">Run the store.<br /><em className="text-haldi">Every pack of it.</em></p>
        <p className="text-sm text-cream/50">Admin panel · demo</p>
      </div>
      <div className="flex items-center justify-center bg-[#f4f1ea] p-6">
        <form onSubmit={submit} className="w-full max-w-sm space-y-4">
          <h1 className="font-display text-4xl">Sign in</h1>
          <Field label="Email"><input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} /></Field>
          <Field label="Password"><input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} /></Field>
          {error && <p className="text-sm text-mirch">{error}</p>}
          <Btn className="w-full py-2.5">Sign in</Btn>
          <div className="rounded-xl bg-white p-4 text-sm ring-1 ring-ink/10">
            <p className="font-medium">Demo accounts</p>
            <p className="mb-2 text-xs text-ink/50">Each role sees different sections. Tap one to fill it in.</p>
            {DEMO.map(([r, e, p]) => (
              <button type="button" key={e} onClick={() => { setEmail(e); setPassword(p); setError('') }}
                className="flex w-full justify-between rounded-lg px-2 py-1.5 text-left hover:bg-ink/5">
                <span>{r}</span><span className="text-ink/50">{e}</span>
              </button>
            ))}
          </div>
        </form>
      </div>
    </div>
  )
}
