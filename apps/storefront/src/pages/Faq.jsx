import { useDb } from '../lib/db.js'

export default function Faq() {
  const faqs = useDb((s) => s.faqs)
  return (
    <div className="mx-auto max-w-3xl px-5 py-12 md:py-16">
      <h1 className="font-display text-5xl md:text-7xl">FAQ</h1>
      <div className="mt-10 divide-y divide-ink/15 border-y border-ink/15">
        {faqs.map((f) => (
          <details key={f.q} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-2xl">
              {f.q}<span className="text-haldi transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-ink/70">{f.a}</p>
          </details>
        ))}
      </div>
    </div>
  )
}
