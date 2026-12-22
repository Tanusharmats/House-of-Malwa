import { useDb } from '../lib/db.js'

export default function Stores() {
  const stores = useDb((s) => s.stores)
  return (
    <div className="mx-auto max-w-7xl px-5 py-12 md:py-16">
      <h1 className="font-display text-5xl md:text-7xl">Find us</h1>
      <p className="mt-3 max-w-xl text-ink/70">Buy online anywhere in India, or pick up a pack at these shops. (Demo list.)</p>
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stores.map((s) => (
          <div key={s.name} className="rounded-3xl bg-paper p-6 ring-1 ring-ink/10">
            <p className="text-xs uppercase tracking-widest text-mirch">{s.type}</p>
            <p className="mt-3 font-display text-4xl">{s.city}</p>
            <p className="mt-4 font-semibold">{s.name}</p>
            <p className="text-sm text-ink/60">{s.address}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
