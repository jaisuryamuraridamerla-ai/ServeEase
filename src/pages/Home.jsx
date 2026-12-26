import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CalendarCheck, Search, ShieldCheck, Wallet } from 'lucide-react'
import { useStore } from '../lib/store'
import { icons } from '../components/ui'
import ProviderCard from '../components/ProviderCard'

export default function Home() {
  const { db, rating, isPublic } = useStore()
  const [q, setQ] = useState('')
  const navigate = useNavigate()
  const top = db.providers.filter(isPublic).sort((a, b) => rating(b.id).avg - rating(a.id).avg).slice(0, 3)

  return (
    <>
      <section className="relative overflow-hidden bg-ink">
        <div className="absolute -left-32 -top-24 size-96 rounded-[40%_60%_55%_45%] bg-brand/40" />
        <div className="absolute -bottom-40 -right-24 size-[28rem] rounded-[60%_40%_45%_55%] bg-sun/25" />
        <div className="relative mx-auto max-w-3xl px-4 py-20 text-center sm:py-28">
          <h1 className="text-4xl font-bold leading-tight text-white sm:text-5xl">Home services,<br />booked in a <span className="text-sun">fixed slot.</span></h1>
          <p className="mx-auto mt-4 max-w-xl text-slate-300">Find electricians, plumbers and cleaners near you, see the price first, and pay after the work is done.</p>
          <form className="mx-auto mt-8 flex max-w-lg flex-col gap-2 sm:flex-row" onSubmit={(e) => { e.preventDefault(); navigate(`/providers?q=${encodeURIComponent(q)}`) }}>
            <input className="input py-3" placeholder="What do you need? e.g. fan repair" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search services" />
            <button className="btn bg-sun px-6 text-ink hover:brightness-95"><Search size={16} />Search</button>
          </form>
        </div>
      </section>

      <section className="page">
        <h2 className="mb-4 text-2xl font-bold">Browse by category</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {db.categories.filter((c) => c.active).map((c) => {
            const Icon = icons[c.icon] || icons.Wrench
            return (
              <Link key={c.id} to={`/providers?category=${c.id}`} className="card flex flex-col items-center gap-2 text-center hover:border-brand">
                <Icon className="text-brand" size={28} />
                <span className="text-sm font-semibold text-ink">{c.name}</span>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="page pt-0">
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-2xl font-bold">Top rated providers</h2>
          <Link to="/providers" className="text-sm font-semibold text-brand">See all</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{top.map((p) => <ProviderCard key={p.id} provider={p} />)}</div>
      </section>

      <section className="page grid gap-4 pt-0 md:grid-cols-3">
        {[[ShieldCheck, 'Approved providers', 'An admin checks every provider before they appear in search.'],
          [CalendarCheck, 'No double booking', 'Only one request can be accepted for each slot.'],
          [Wallet, 'Pay after service', 'The price is shown up front. You pay when the job is done.']].map(([Icon, title, text]) => (
          <div key={title} className="card">
            <Icon className="mb-3 text-brand" />
            <h3 className="font-semibold">{title}</h3>
            <p className="mt-1 text-sm">{text}</p>
          </div>
        ))}
      </section>
    </>
  )
}
