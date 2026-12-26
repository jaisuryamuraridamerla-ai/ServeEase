import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../lib/store'
import { niceDate } from '../lib/dates'
import { Badge, Empty, Tabs } from '../components/ui'

export function BookingCard({ booking, children }) {
  const { db } = useStore()
  const service = db.services.find((s) => s.id === booking.serviceId)
  const slot = db.slots.find((s) => s.id === booking.slotId)
  const provider = db.providers.find((p) => p.id === booking.providerId)
  const customer = db.users.find((u) => u.id === booking.customerId)
  return (
    <article className="card">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold">{service?.title} <span className="text-sm font-normal text-slate-400">#{booking.id}</span></h3>
          <p className="text-sm">{provider?.name} · Customer: {customer?.name}</p>
          <p className="text-sm">{niceDate(slot.date)}, {slot.start} - {slot.end} · ₹{booking.price} (pay after service)</p>
          <p className="text-sm text-slate-500">{booking.address}{booking.notes && ` · ${booking.notes}`}</p>
        </div>
        <Badge status={booking.status} />
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-medium text-brand">Status history</summary>
        <ol className="mt-2 space-y-1 border-l-2 border-teal-200 pl-3">
          {booking.history.map((h, i) => <li key={i}><span className="capitalize">{h.status.replace('_', ' ')}</span> · {h.by} · {new Date(h.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</li>)}
        </ol>
      </details>
      {children && <div className="mt-3 flex flex-wrap items-start gap-2">{children}</div>}
    </article>
  )
}

function Feedback({ booking }) {
  const { db, actions } = useStore()
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [issue, setIssue] = useState('')
  const reviewed = db.reviews.some((r) => r.bookingId === booking.id)
  const complained = db.complaints.some((c) => c.bookingId === booking.id)
  return (
    <div className="w-full space-y-2">
      {booking.status === 'completed' && (reviewed ? <p className="text-sm text-green-700">You reviewed this booking.</p> : (
        <form className="flex flex-col gap-2 sm:flex-row" onSubmit={(e) => { e.preventDefault(); actions.addReview(booking.id, rating, comment.trim()) }}>
          <select className="input sm:w-28" value={rating} onChange={(e) => setRating(Number(e.target.value))} aria-label="Rating">{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}</select>
          <input className="input" required maxLength={500} placeholder="How was the service?" value={comment} onChange={(e) => setComment(e.target.value)} aria-label="Review" />
          <button className="btn-primary shrink-0">Submit review</button>
        </form>
      ))}
      {complained ? <p className="text-sm text-slate-500">Complaint raised.</p> : (
        <details className="text-sm">
          <summary className="cursor-pointer text-slate-500">Raise a complaint</summary>
          <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); actions.addComplaint(booking.id, issue.trim()) }}>
            <input className="input" required minLength={5} placeholder="What went wrong?" value={issue} onChange={(e) => setIssue(e.target.value)} aria-label="Complaint" />
            <button className="btn-outline shrink-0">Send</button>
          </form>
        </details>
      )}
    </div>
  )
}

export default function Bookings() {
  const { db, user, actions } = useStore()
  const [tab, setTab] = useState('Upcoming')
  const mine = db.bookings.filter((b) => b.customerId === user.id).sort((a, b) => b.id - a.id)
  const upcoming = ['requested', 'accepted', 'in_progress']
  const list = mine.filter((b) => upcoming.includes(b.status) === (tab === 'Upcoming'))
  return (
    <div className="page max-w-3xl">
      <h1 className="mb-4 text-3xl font-bold">My bookings</h1>
      <Tabs tabs={['Upcoming', 'Past']} active={tab} onChange={setTab} />
      <div className="space-y-4">
        {list.length === 0 && <Empty text="Nothing here yet."><Link to="/providers" className="btn-primary">Find a service</Link></Empty>}
        {list.map((b) => (
          <BookingCard key={b.id} booking={b}>
            {['requested', 'accepted'].includes(b.status) && <button className="btn-danger" onClick={() => actions.changeStatus(b.id, 'cancelled')}>Cancel booking</button>}
            {['completed', 'in_progress'].includes(b.status) && <Feedback booking={b} />}
          </BookingCard>
        ))}
      </div>
    </div>
  )
}
