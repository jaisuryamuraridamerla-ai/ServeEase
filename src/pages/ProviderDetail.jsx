import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import { ACTIVE, useStore } from '../lib/store'
import { isoDate, niceDate, slotStart } from '../lib/dates'
import { Empty, Stars } from '../components/ui'

export default function ProviderDetail() {
  const { id } = useParams()
  const { db, user, actions, rating, isPublic } = useStore()
  const navigate = useNavigate()
  const [serviceId, setServiceId] = useState(null)
  const [date, setDate] = useState(isoDate(1))
  const [slotId, setSlotId] = useState(null)
  const [address, setAddress] = useState('')
  const [notes, setNotes] = useState('')

  const provider = db.providers.find((p) => p.id === Number(id))
  if (!provider || !isPublic(provider)) return <div className="page"><Empty text="Provider not found."><Link to="/providers" className="btn-primary">Back to search</Link></Empty></div>

  const services = db.services.filter((s) => s.providerId === provider.id && s.active)
  const slots = db.slots.filter((s) => s.providerId === provider.id && s.date === date).sort((a, b) => a.start.localeCompare(b.start))
  const reviews = db.reviews.filter((r) => r.providerId === provider.id)
  const { avg, count } = rating(provider.id)
  const service = services.find((s) => s.id === serviceId)

  const submit = (e) => {
    e.preventDefault()
    if (!user) return navigate('/login', { state: { from: `/providers/${id}` } })
    if (actions.requestBooking({ serviceId, slotId, address: address.trim(), notes })) navigate('/bookings')
  }

  return (
    <div className="page grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="min-w-0 space-y-6">
        <div className="card">
          <h1 className="text-2xl font-bold">{provider.name}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-3 text-sm"><Stars value={avg} count={count} /><span>{provider.years} yrs experience</span><span className="inline-flex items-center gap-1"><MapPin size={14} />{provider.area}</span></p>
          <p className="mt-3">{provider.bio}</p>
        </div>

        <div className="card">
          <h2 className="mb-3 text-lg font-semibold">1. Choose a service</h2>
          {services.length === 0 && <p className="text-sm">No services listed yet.</p>}
          <div className="space-y-2">
            {services.map((s) => (
              <label key={s.id} className={`flex cursor-pointer items-center justify-between rounded-xl border p-3 ${serviceId === s.id ? 'border-brand bg-teal-50' : 'border-slate-200'}`}>
                <span className="flex items-center gap-3">
                  <input type="radio" name="service" checked={serviceId === s.id} onChange={() => setServiceId(s.id)} className="accent-brand" />
                  <span><b className="text-ink">{s.title}</b><br /><span className="text-sm text-slate-500">{s.minutes} min</span></span>
                </span>
                <b className="text-brand">₹{s.price}</b>
              </label>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 className="mb-3 text-lg font-semibold">Reviews</h2>
          {reviews.length === 0 ? <p className="text-sm">No reviews yet.</p> : reviews.map((r) => (
            <div key={r.id} className="border-t border-slate-100 py-3 first:border-0">
              <p className="flex justify-between text-sm"><b className="text-ink">{r.customerName}</b><Stars value={r.rating} /></p>
              <p className="text-sm">{r.comment}</p>
            </div>
          ))}
        </div>
      </div>

      <form className="card h-fit min-w-0 space-y-4 lg:sticky lg:top-20" onSubmit={submit}>
        <h2 className="text-lg font-semibold">2. Pick a slot</h2>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {Array.from({ length: 7 }, (_, i) => isoDate(i)).map((d) => (
            <button type="button" key={d} onClick={() => { setDate(d); setSlotId(null) }} className={`btn shrink-0 border ${date === d ? 'border-brand bg-brand text-white' : 'border-slate-300'}`}>{niceDate(d)}</button>
          ))}
        </div>
        {slots.length === 0 ? <p className="text-sm">No slots on this day.</p> : (
          <div className="grid grid-cols-3 gap-2">
            {slots.map((s) => {
              const taken = slotStart(s) <= new Date() || db.bookings.some((b) => b.slotId === s.id && ACTIVE.includes(b.status))
              return <button type="button" key={s.id} disabled={taken} onClick={() => setSlotId(s.id)} className={`btn border ${slotId === s.id ? 'border-brand bg-teal-50 text-brand' : 'border-slate-300'} disabled:line-through`}>{s.start}</button>
            })}
          </div>
        )}
        <div>
          <label className="label" htmlFor="address">Service address</label>
          <input id="address" className="input" required minLength={8} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House no, street, area" />
        </div>
        <div>
          <label className="label" htmlFor="notes">Notes (optional)</label>
          <textarea id="notes" className="input" rows={2} maxLength={300} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
        <p className="flex justify-between text-sm"><span>Pay after service</span><b className="text-ink">{service ? `₹${service.price}` : '—'}</b></p>
        <button className="btn-primary w-full" disabled={!serviceId || !slotId || (user && user.role !== 'customer')}>{user ? 'Request booking' : 'Log in to book'}</button>
        {user && user.role !== 'customer' && <p className="text-xs text-slate-500">Only customer accounts can book.</p>}
      </form>
    </div>
  )
}
