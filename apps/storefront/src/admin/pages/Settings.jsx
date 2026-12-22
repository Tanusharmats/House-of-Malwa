import { useState } from 'react'
import { db, useDb } from '../../lib/db.js'
import { useAdmin } from '../auth.js'
import { Btn, Card, Field, inputCls, PageHead } from '../ui.jsx'

export default function Settings() {
  const { user } = useAdmin()
  const saved = useDb((s) => s.settings)
  const [s, setS] = useState(() => ({ ...saved, freeShipping: saved.freeShippingPaise / 100, shippingFee: saved.shippingPaise / 100, gst: saved.gstRate * 100 }))
  const [done, setDone] = useState(false)
  const [reset, setReset] = useState(false)
  const set = (k, v) => { setS({ ...s, [k]: v }); setDone(false) }
  const save = (e) => {
    e.preventDefault()
    const { freeShipping, shippingFee, gst, ...rest } = s
    db.update((d) => { d.settings = { ...rest, freeShippingPaise: Math.round(freeShipping * 100), shippingPaise: Math.round(shippingFee * 100), gstRate: Number(gst) / 100, lowStockThreshold: Number(rest.lowStockThreshold) } }, { user, action: 'Settings updated' })
    setDone(true)
  }
  return (
    <form onSubmit={save} className="max-w-3xl space-y-4">
      <PageHead title="Settings">{done && <span className="text-sm text-leaf">Saved</span>}<Btn>Save</Btn></PageHead>
      <Card title="Shipping and tax">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Free shipping from (₹)"><input id="s-free" type="number" min="0" value={s.freeShipping} onChange={(e) => set('freeShipping', e.target.value)} className={inputCls} /></Field>
          <Field label="Shipping fee below that (₹)"><input id="s-fee" type="number" min="0" value={s.shippingFee} onChange={(e) => set('shippingFee', e.target.value)} className={inputCls} /></Field>
          <Field label="GST rate (%)" hint="Namkeen is 5% from 22 Sep 2025. Prices are GST-inclusive."><input id="s-gst" type="number" min="0" step="0.5" value={s.gst} onChange={(e) => set('gst', e.target.value)} className={inputCls} /></Field>
          <Field label="Low-stock alert at (packs)"><input id="s-low" type="number" min="0" value={s.lowStockThreshold} onChange={(e) => set('lowStockThreshold', e.target.value)} className={inputCls} /></Field>
        </div>
      </Card>
      <Card title="Business details">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Store name"><input id="s-name" value={s.storeName} onChange={(e) => set('storeName', e.target.value)} className={inputCls} /></Field>
          <Field label="FSSAI licence number"><input id="s-fssai" value={s.fssai} onChange={(e) => set('fssai', e.target.value)} className={inputCls} /></Field>
          <Field label="GSTIN"><input id="s-gstin" value={s.gstin} onChange={(e) => set('gstin', e.target.value)} className={inputCls} /></Field>
          <Field label="Support phone"><input id="s-phone" value={s.supportPhone} onChange={(e) => set('supportPhone', e.target.value)} className={inputCls} /></Field>
          <Field label="Support email" className="sm:col-span-2"><input id="s-email" type="email" value={s.supportEmail} onChange={(e) => set('supportEmail', e.target.value)} className={inputCls} /></Field>
        </div>
      </Card>
      <Card title="Demo data">
        <p className="text-sm text-ink/70">Put every product, order, user and setting back to the starting sample data.</p>
        {reset ? (
          <div className="mt-3 flex gap-2"><Btn type="button" variant="danger" onClick={() => { db.reset(); location.reload() }}>Yes, reset everything</Btn><Btn type="button" variant="light" onClick={() => setReset(false)}>Cancel</Btn></div>
        ) : <Btn type="button" variant="danger" className="mt-3" onClick={() => setReset(true)}>Reset demo data</Btn>}
      </Card>
    </form>
  )
}
