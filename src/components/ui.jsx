import { useEffect, useState } from 'react'
import { AirVent, Hammer, Inbox, Paintbrush, Sparkles, Star, Wrench, Zap } from 'lucide-react'

export const icons = { AirVent, Hammer, Paintbrush, Sparkles, Wrench, Zap }

export const Stars = ({ value, count }) => (
  <span className="inline-flex items-center gap-1 text-sm">
    <Star size={15} className="fill-sun text-sun" />
    {value ? value.toFixed(1) : 'New'}
    {count !== undefined && <span className="text-slate-400">({count})</span>}
  </span>
)

const tones = {
  requested: 'bg-amber-100 text-amber-800', accepted: 'bg-teal-100 text-teal-800', in_progress: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800', rejected: 'bg-red-100 text-red-700', cancelled: 'bg-slate-200 text-slate-600',
  pending: 'bg-amber-100 text-amber-800', approved: 'bg-green-100 text-green-800', open: 'bg-amber-100 text-amber-800', resolved: 'bg-green-100 text-green-800',
}
export const Badge = ({ status }) => (
  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${tones[status]}`}>{status.replace('_', ' ')}</span>
)

export const Empty = ({ text, children }) => (
  <div className="card flex flex-col items-center gap-3 py-12 text-center text-slate-500">
    <Inbox size={32} />
    <p>{text}</p>
    {children}
  </div>
)

export function useFakeLoading(key) {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    setLoading(true)
    const t = setTimeout(() => setLoading(false), 350)
    return () => clearTimeout(t)
  }, [key])
  return loading
}

export const Skeletons = ({ n = 6 }) => (
  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading">
    {Array.from({ length: n }, (_, i) => <div key={i} className="h-44 animate-pulse rounded-2xl bg-slate-200" />)}
  </div>
)

export const Tabs = ({ tabs, active, onChange }) => (
  <div className="mb-6 flex gap-1 overflow-x-auto border-b border-slate-200">
    {tabs.map((t) => (
      <button key={t} onClick={() => onChange(t)}
        className={`cursor-pointer whitespace-nowrap border-b-2 px-4 py-2 text-sm font-semibold ${active === t ? 'border-brand text-brand' : 'border-transparent text-slate-500 hover:text-ink'}`}>
        {t}
      </button>
    ))}
  </div>
)

export const Stat = ({ label, value }) => (
  <div className="card">
    <p className="font-display text-2xl font-bold text-brand">{value}</p>
    <p className="text-sm text-slate-500">{label}</p>
  </div>
)
