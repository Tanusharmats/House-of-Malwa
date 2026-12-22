import { useState } from 'react'
import { useDb } from '../../lib/db.js'
import { Card, inputCls, PageHead, Table } from '../ui.jsx'

export default function Audit() {
  const audit = useDb((s) => s.audit)
  const [q, setQ] = useState('')
  const t = q.trim().toLowerCase()
  const list = audit.filter((a) => !t || [a.user, a.action, a.detail].join(' ').toLowerCase().includes(t))
  return (
    <div>
      <PageHead title="Audit log" sub="Every change made in the admin panel, newest first">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search audit log" className={`${inputCls} w-56`} />
      </PageHead>
      <Card>
        <Table head={['When', 'Who', 'Action', 'Detail']} empty={!list.length && 'No activity yet.'}>
          {list.map((a, i) => (
            <tr key={i}>
              <td className="whitespace-nowrap px-3 py-2.5 text-ink/60">{new Date(a.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</td>
              <td className="px-3 py-2.5">{a.user}</td>
              <td className="px-3 py-2.5 font-medium">{a.action}</td>
              <td className="px-3 py-2.5 text-ink/70">{a.detail}</td>
            </tr>
          ))}
        </Table>
      </Card>
    </div>
  )
}
