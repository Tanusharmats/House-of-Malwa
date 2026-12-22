import { useState } from 'react'
import { db, useDb } from '../../lib/db.js'
import { useAdmin } from '../auth.js'
import { Btn, Card, Field, inputCls, PageHead } from '../ui.jsx'

export default function Content() {
  const { user } = useAdmin()
  const saved = useDb((s) => s.content)
  const faqsSaved = useDb((s) => s.faqs)
  const products = useDb((s) => s.products)
  const [c, setC] = useState(() => structuredClone(saved))
  const [faqs, setFaqs] = useState(() => structuredClone(faqsSaved))
  const [done, setDone] = useState(false)
  const set = (k, v) => { setC({ ...c, [k]: v }); setDone(false) }
  const save = (e) => {
    e.preventDefault()
    db.update((s) => { s.content = { ...c, announcements: c.announcements.map((a) => a.trim()).filter(Boolean) }; s.faqs = faqs.filter((f) => f.q.trim()) }, { user, action: 'Site content updated' })
    setDone(true)
  }
  return (
    <form onSubmit={save} className="max-w-3xl space-y-4">
      <PageHead title="Site content" sub="Changes go live on the store as soon as you save">
        {done && <span className="text-sm text-leaf">Saved</span>}
        <Btn>Save</Btn>
      </PageHead>
      <Card title="Homepage hero">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Small line above the headline" className="sm:col-span-2"><input id="c-kicker" value={c.heroKicker} onChange={(e) => set('heroKicker', e.target.value)} className={inputCls} /></Field>
          <Field label="Headline"><input id="c-title" value={c.heroTitle} onChange={(e) => set('heroTitle', e.target.value)} className={inputCls} /></Field>
          <Field label="Headline accent (red italic)"><input id="c-accent" value={c.heroAccent} onChange={(e) => set('heroAccent', e.target.value)} className={inputCls} /></Field>
          <Field label="Text" className="sm:col-span-2"><textarea id="c-text" rows={3} value={c.heroText} onChange={(e) => set('heroText', e.target.value)} className={inputCls} /></Field>
          <Field label="Featured product (3D packet)" className="sm:col-span-2">
            <select id="c-product" value={c.heroProduct} onChange={(e) => set('heroProduct', e.target.value)} className={inputCls}>{products.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}</select>
          </Field>
        </div>
      </Card>
      <Card title="Announcement bar" action={<Btn type="button" variant="light" onClick={() => set('announcements', [...c.announcements, ''])}>Add line</Btn>}>
        <div className="space-y-2">
          {c.announcements.map((a, i) => (
            <div key={i} className="flex gap-2">
              <input id={`ann-${i}`} aria-label={`Announcement ${i + 1}`} value={a} onChange={(e) => set('announcements', c.announcements.map((x, j) => (j === i ? e.target.value : x)))} className={inputCls} />
              <Btn type="button" variant="danger" aria-label="Remove" onClick={() => set('announcements', c.announcements.filter((_, j) => j !== i))}>✕</Btn>
            </div>
          ))}
        </div>
      </Card>
      <Card title="FAQ" action={<Btn type="button" variant="light" onClick={() => setFaqs([...faqs, { q: '', a: '' }])}>Add question</Btn>}>
        <div className="space-y-3">
          {faqs.map((f, i) => (
            <div key={i} className="space-y-2 rounded-xl bg-[#f4f1ea] p-3">
              <div className="flex gap-2">
                <input id={`faq-q-${i}`} aria-label="Question" value={f.q} onChange={(e) => setFaqs(faqs.map((x, j) => (j === i ? { ...x, q: e.target.value } : x)))} className={inputCls} />
                <Btn type="button" variant="danger" aria-label="Remove" onClick={() => setFaqs(faqs.filter((_, j) => j !== i))}>✕</Btn>
              </div>
              <textarea id={`faq-a-${i}`} aria-label="Answer" rows={2} value={f.a} onChange={(e) => setFaqs(faqs.map((x, j) => (j === i ? { ...x, a: e.target.value } : x)))} className={inputCls} />
            </div>
          ))}
        </div>
      </Card>
    </form>
  )
}
