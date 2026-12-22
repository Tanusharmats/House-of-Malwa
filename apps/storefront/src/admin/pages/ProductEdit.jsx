import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { db, useDb } from '../../lib/db.js'
import { useAdmin } from '../auth.js'
import Packet from '../../components/Packet.jsx'
import { Btn, Card, Field, inputCls, PageHead, Toggle } from '../ui.jsx'

const blank = {
  slug: '', name: '', short: '', category: 'classic', heat: 2, colour: '#e3a21a', accent: '#1f1a15', rating: 0, reviewsCount: 0,
  description: '', ingredients: '', allergens: '', shelfLifeDays: 90, status: 'draft',
  variants: [{ sku: '200', label: '200 g', grams: 200, price: 9000, mrp: 9900, stock: 0 }],
}
const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export default function ProductEdit() {
  const { slug } = useParams()
  const isNew = slug === 'new'
  const { user, can } = useAdmin()
  const editable = can('products.manage')
  const categories = useDb((s) => s.categories)
  const existing = useDb((s) => s.products.find((p) => p.slug === slug))
  const [p, setP] = useState(() => structuredClone(isNew ? blank : existing))
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const navigate = useNavigate()
  if (!p) return <p>Product not found. <Link to="/admin/products" className="underline">Back</Link></p>

  const set = (k, v) => setP({ ...p, [k]: v })
  const setV = (i, k, v) => setP({ ...p, variants: p.variants.map((x, j) => (j === i ? { ...x, [k]: v } : x)) })
  const rs = (paise) => (paise / 100).toString()
  const toPaise = (s) => Math.round(Number(s || 0) * 100)

  const save = (e) => {
    e.preventDefault()
    const finalSlug = isNew ? slugify(p.name) : p.slug
    if (!finalSlug) return setError('Give the product a name.')
    if (isNew && db.get().products.some((x) => x.slug === finalSlug)) return setError('A product with this name already exists.')
    if (!p.variants.length) return setError('Add at least one packet size.')
    if (new Set(p.variants.map((v) => v.sku)).size !== p.variants.length) return setError('Each packet size needs a different SKU.')
    const clean = { ...p, slug: finalSlug, heat: Number(p.heat), shelfLifeDays: Number(p.shelfLifeDays), variants: p.variants.map((v) => ({ ...v, grams: Number(v.grams), stock: Number(v.stock) })) }
    db.update((s) => {
      const i = s.products.findIndex((x) => x.slug === finalSlug)
      if (i >= 0) s.products[i] = clean; else s.products.push(clean)
    }, { user, action: isNew ? 'Product created' : 'Product updated', detail: clean.name })
    navigate('/admin/products')
  }
  const remove = () => {
    db.update((s) => { s.products = s.products.filter((x) => x.slug !== p.slug) }, { user, action: 'Product deleted', detail: p.name })
    navigate('/admin/products')
  }

  return (
    <form onSubmit={save}>
      <PageHead title={isNew ? 'New product' : p.name} sub={isNew ? 'Saved as a draft until you switch it live' : `/products/${p.slug}`}>
        <Link to="/admin/products" className="text-sm text-ink/60 hover:text-ink">← Products</Link>
        {editable && <Btn>Save</Btn>}
      </PageHead>
      {error && <p className="mb-4 rounded-lg bg-mirch/10 px-4 py-2 text-sm text-mirch">{error}</p>}
      <fieldset disabled={!editable} className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-4">
          <Card title="Details">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Name" className="sm:col-span-2"><input id="p-name" required value={p.name} onChange={(e) => set('name', e.target.value)} className={inputCls} /></Field>
              <Field label="Short line (shop cards)" className="sm:col-span-2"><input id="p-short" value={p.short} onChange={(e) => set('short', e.target.value)} className={inputCls} /></Field>
              <Field label="Description" className="sm:col-span-2"><textarea id="p-desc" rows={4} value={p.description} onChange={(e) => set('description', e.target.value)} className={inputCls} /></Field>
              <Field label="Ingredients" className="sm:col-span-2"><textarea id="p-ingr" rows={2} value={p.ingredients} onChange={(e) => set('ingredients', e.target.value)} className={inputCls} /></Field>
              <Field label="Allergens"><input id="p-allergens" value={p.allergens} onChange={(e) => set('allergens', e.target.value)} className={inputCls} /></Field>
              <Field label="Shelf life (days)"><input id="p-shelf" type="number" min="1" value={p.shelfLifeDays} onChange={(e) => set('shelfLifeDays', e.target.value)} className={inputCls} /></Field>
            </div>
          </Card>
          <Card title="Packet sizes and prices" action={editable && <Btn type="button" variant="light" onClick={() => setP({ ...p, variants: [...p.variants, { sku: 'new' + p.variants.length, label: '', grams: 0, price: 0, mrp: 0, stock: 0 }] })}>Add size</Btn>}>
            <div className="space-y-3">
              {p.variants.map((v, i) => (
                <div key={i} className="grid grid-cols-2 gap-2 rounded-xl bg-[#f4f1ea] p-3 sm:grid-cols-[1fr_1fr_1fr_1fr_1fr_1fr_auto] sm:items-end">
                  <Field label="Label"><input id={`v-label-${i}`} required value={v.label} onChange={(e) => setV(i, 'label', e.target.value)} placeholder="500 g" className={inputCls} /></Field>
                  <Field label="SKU"><input id={`v-sku-${i}`} required value={v.sku} onChange={(e) => setV(i, 'sku', e.target.value)} className={inputCls} /></Field>
                  <Field label="Grams"><input id={`v-grams-${i}`} type="number" min="1" value={v.grams} onChange={(e) => setV(i, 'grams', e.target.value)} className={inputCls} /></Field>
                  <Field label="Price ₹"><input id={`v-price-${i}`} type="number" min="0" step="0.01" value={rs(v.price)} onChange={(e) => setV(i, 'price', toPaise(e.target.value))} className={inputCls} /></Field>
                  <Field label="MRP ₹"><input id={`v-mrp-${i}`} type="number" min="0" step="0.01" value={rs(v.mrp)} onChange={(e) => setV(i, 'mrp', toPaise(e.target.value))} className={inputCls} /></Field>
                  <Field label="Stock"><input id={`v-stock-${i}`} type="number" min="0" value={v.stock} onChange={(e) => setV(i, 'stock', e.target.value)} className={inputCls} /></Field>
                  {editable && <Btn type="button" variant="danger" aria-label="Remove size" onClick={() => setP({ ...p, variants: p.variants.filter((_, j) => j !== i) })}>✕</Btn>}
                </div>
              ))}
            </div>
          </Card>
        </div>
        <div className="space-y-4">
          <Card title="Status">
            <div className="flex items-center justify-between text-sm"><span>{p.status === 'active' ? 'Live on the store' : 'Draft (hidden)'}</span><Toggle label="Live" checked={p.status === 'active'} onChange={(on) => set('status', on ? 'active' : 'draft')} disabled={!editable} /></div>
          </Card>
          <Card title="Organise">
            <div className="space-y-3">
              <Field label="Category"><select id="p-cat" value={p.category} onChange={(e) => set('category', e.target.value)} className={inputCls}>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></Field>
              <Field label={`Heat level: ${p.heat} of 5`}><input id="p-heat" type="range" min="0" max="5" value={p.heat} onChange={(e) => set('heat', e.target.value)} className="w-full accent-mirch" /></Field>
              <div className="flex items-center justify-between text-sm"><span>Bestseller badge</span><Toggle label="Bestseller" checked={!!p.bestseller} onChange={(v) => set('bestseller', v)} disabled={!editable} /></div>
            </div>
          </Card>
          <Card title="Pack colours">
            <div className="flex items-center gap-4">
              <div className="flex h-36 w-28 items-center justify-center rounded-xl" style={{ background: p.colour + '33' }}><Packet product={{ ...p, name: p.name || 'New Sev', slug: p.slug || 'new' }} size={p.variants[0]?.label} className="h-32" /></div>
              <div className="space-y-2 text-sm">
                <label className="flex items-center gap-2"><input id="p-colour" type="color" value={p.colour} onChange={(e) => set('colour', e.target.value)} /> Pack</label>
                <label className="flex items-center gap-2"><input id="p-accent" type="color" value={p.accent} onChange={(e) => set('accent', e.target.value)} /> Print</label>
              </div>
            </div>
            <p className="mt-2 text-xs text-ink/50">Also colours the 3D packet on the store.</p>
          </Card>
          {editable && !isNew && (
            <Card title="Danger zone">
              {confirmDelete ? (
                <div className="text-sm"><p>Delete {p.name}? Past orders keep their copy.</p><div className="mt-2 flex gap-2"><Btn type="button" variant="danger" onClick={remove}>Delete</Btn><Btn type="button" variant="light" onClick={() => setConfirmDelete(false)}>Keep</Btn></div></div>
              ) : <Btn type="button" variant="danger" onClick={() => setConfirmDelete(true)}>Delete product</Btn>}
            </Card>
          )}
        </div>
      </fieldset>
    </form>
  )
}
