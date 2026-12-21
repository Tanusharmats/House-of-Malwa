import { Link } from 'react-router-dom'
import { Button, Marquee } from '../components/bits.jsx'

export default function Story() {
  return (
    <div>
      <section className="mx-auto max-w-5xl px-5 py-16 md:py-24">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-mirch">Our story</p>
        <h1 className="mt-4 font-display text-5xl leading-[0.95] md:text-8xl">A town, a snack and a <em className="text-mirch">family recipe.</em></h1>
      </section>
      <div className="border-y border-ink bg-ink py-4 font-display text-2xl text-cream md:text-4xl">
        <Marquee items={['Ratlam', 'Indore', 'Ujjain', 'Mandsaur', 'Dewas', 'Dhar']} />
      </div>
      <section className="mx-auto grid max-w-5xl gap-10 px-5 py-16 md:grid-cols-2 md:py-24">
        <p className="font-display text-3xl leading-snug">Ratlami Sev is one of Madhya Pradesh's best-known foods, and it has a GI tag that ties it to Ratlam.</p>
        <div className="space-y-5 text-lg text-ink/75">
          <p>What makes it different is the masala: clove and black pepper worked into the besan dough, giving a warm, peppery bite you won't find in ordinary sev.</p>
          <p>House of Malwa makes it in small batches in Ratlam, fries it in groundnut oil and seals it the same day, so the pack you open in Bengaluru tastes like the one bought at the counter at home.</p>
          <p className="text-sm text-ink/50">This is placeholder brand copy for the demo. Replace it with the real House of Malwa story.</p>
          <Button as={Link} to="/shop">Taste it</Button>
        </div>
      </section>
    </div>
  )
}
