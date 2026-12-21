import { Link } from 'react-router-dom'
import { Button } from '../components/bits.jsx'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <p className="font-display text-8xl text-haldi">404</p>
      <h1 className="mt-4 font-display text-4xl">This page has been eaten.</h1>
      <Button as={Link} to="/" className="mt-8">Back home</Button>
    </div>
  )
}
