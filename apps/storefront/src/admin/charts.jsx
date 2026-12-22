import { useEffect, useRef, useState } from 'react'

// Line chart for a daily series, with an optional dashed comparison series.
export function LineChart({ points, compare, format = (v) => v, height = 240 }) {
  const ref = useRef(null)
  const [w, setW] = useState(300)
  const [hover, setHover] = useState(null)
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  const pad = { l: 56, r: 12, t: 12, b: 26 }
  const iw = Math.max(10, w - pad.l - pad.r), ih = height - pad.t - pad.b
  const max = Math.max(1, ...points.map((p) => p.v), ...(compare || []).map((p) => p.v)) * 1.1
  const x = (i) => pad.l + (points.length < 2 ? 0 : (i / (points.length - 1)) * iw)
  const y = (v) => pad.t + ih - (v / max) * ih
  const path = (arr) => arr.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join('')
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => max * t)
  const labelEvery = Math.ceil(points.length / Math.max(2, Math.floor(iw / 70)))
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect()
    const i = Math.round(((e.clientX - r.left - pad.l) / iw) * (points.length - 1))
    setHover(i >= 0 && i < points.length ? i : null)
  }
  return (
    <div ref={ref} className="relative w-full min-w-0 overflow-hidden" onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
      <svg width={w} height={height} className="block">
        {ticks.map((t, i) => (
          <g key={i}>
            <line x1={pad.l} x2={w - pad.r} y1={y(t)} y2={y(t)} stroke="#1f1a15" strokeOpacity=".07" />
            <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#1f1a15" fillOpacity=".5">{format(t)}</text>
          </g>
        ))}
        {points.map((p, i) => i % labelEvery === 0 && (
          <text key={i} x={x(i)} y={height - 6} textAnchor="middle" fontSize="11" fill="#1f1a15" fillOpacity=".5">{p.label}</text>
        ))}
        {compare && <path d={path(compare)} fill="none" stroke="#1f1a15" strokeOpacity=".3" strokeWidth="1.5" strokeDasharray="4 4" />}
        <path d={`${path(points)}L${x(points.length - 1)},${pad.t + ih}L${pad.l},${pad.t + ih}Z`} fill="#e3a21a" fillOpacity=".18" />
        <path d={path(points)} fill="none" stroke="#c47f00" strokeWidth="2.2" />
        {hover != null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={pad.t + ih} stroke="#1f1a15" strokeOpacity=".25" />
            <circle cx={x(hover)} cy={y(points[hover].v)} r="4.5" fill="#c47f00" stroke="#fff" strokeWidth="2" />
          </g>
        )}
      </svg>
      {hover != null && (
        <div className="pointer-events-none absolute top-0 rounded-lg bg-ink px-3 py-2 text-xs text-cream shadow-lg"
          style={{ left: Math.min(Math.max(0, x(hover) - 70), w - 150) }}>
          <p className="font-semibold">{points[hover].full}</p>
          <p>This period: {format(points[hover].v)}</p>
          {compare && <p className="opacity-70">Previous: {format(compare[hover]?.v ?? 0)}</p>}
        </div>
      )}
    </div>
  )
}

// Horizontal bars as HTML rows.
export function Bars({ rows, format = (v) => v, colour = 'bg-haldi' }) {
  const max = Math.max(1, ...rows.map((r) => r.v))
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.label}>
          <div className="mb-1 flex justify-between gap-3 text-sm"><span className="truncate">{r.label}</span><span className="shrink-0 font-medium tabular-nums">{format(r.v)}</span></div>
          <div className="h-2 rounded-full bg-ink/5"><div className={`h-2 rounded-full ${r.colour || colour}`} style={{ width: `${(r.v / max) * 100}%` }} /></div>
        </li>
      ))}
      {!rows.length && <li className="py-6 text-center text-sm text-ink/50">No data in this period</li>}
    </ul>
  )
}
