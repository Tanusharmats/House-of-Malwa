import { lazy, Suspense } from 'react'
import Packet from '../Packet.jsx'

const Pack3D = lazy(() => import('./Pack3D.jsx'))

const hasWebGL = (() => {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false }
})()

// 3D packet with the flat SVG pack as the loading and no-WebGL fallback.
export default function ProductModel({ product, size, className = '', fallbackClassName = '' }) {
  const label = size || product.variants[0].label
  const fallback = (
    <div className={`flex items-center justify-center ${className}`}>
      <Packet product={product} size={label} className={fallbackClassName} />
    </div>
  )
  if (!hasWebGL) return fallback
  return (
    <Suspense fallback={fallback}>
      <Pack3D product={product} size={label} className={className} />
    </Suspense>
  )
}
