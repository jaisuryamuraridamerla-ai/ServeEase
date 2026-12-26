import { Link } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import { useStore } from '../lib/store'
import { Stars, icons } from './ui'

export default function ProviderCard({ provider }) {
  const { db, rating } = useStore()
  const category = db.categories.find((c) => c.id === provider.categoryId)
  const prices = db.services.filter((s) => s.providerId === provider.id && s.active).map((s) => s.price)
  const Icon = icons[category?.icon] || icons.Wrench
  const { avg, count } = rating(provider.id)
  return (
    <article className="card flex flex-col gap-3 transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-teal-50 text-brand"><Icon /></span>
        <div>
          <h3 className="font-semibold">{provider.name}</h3>
          <p className="text-sm text-slate-500">{category?.name}</p>
        </div>
      </div>
      <div className="flex justify-between text-sm">
        <span className="inline-flex items-center gap-1"><MapPin size={14} />{provider.area}</span>
        <Stars value={avg} count={count} />
      </div>
      <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3">
        <p className="text-sm">{prices.length ? <>From <b className="text-ink">₹{Math.min(...prices)}</b></> : 'No services yet'}</p>
        <Link to={`/providers/${provider.id}`} className="btn-primary">View & book</Link>
      </div>
    </article>
  )
}
