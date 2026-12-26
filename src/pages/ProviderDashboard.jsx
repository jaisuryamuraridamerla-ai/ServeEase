import { useState } from 'react'
import { useStore } from '../lib/store'
import { AREAS } from '../lib/seed'
import { isoDate, niceDate, slotStart } from '../lib/dates'
import { Badge, Empty, Stat, Tabs } from '../components/ui'
import { BookingCard } from './Bookings'

function Services() {
  const { db, user, actions } = useStore()
  const blank = { title: '', price: '', minutes: 60 }
  const [f, setF] = useState(blank)
  const input = (key, label, props) => <input className="input" required aria-label={label} placeholder={label} value={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })} {...props} />
  return (
    <div className="space-y-4">
      <form className="card grid gap-2 sm:grid-cols-4" onSubmit={(e) => { e.preventDefault(); if (actions.addService({ title: f.title.trim(), price: Number(f.price), minutes: Number(f.minutes) })) setF(blank) }}>
        {input('title', 'Service name', { minLength: 3 })}
        {input('price', 'Price (₹)', { type: 'number', min: 1 })}
        {input('minutes', 'Minutes', { type: 'number', min: 15, max: 480 })}
        <button className="btn-primary">Add service</button>
      </form>
      {db.services.filter((s) => s.providerId === user.id).map((s) => (
        <div key={s.id} className="card flex items-center justify-between gap-3">
          <p><b className="text-ink">{s.title}</b> · ₹{s.price} · {s.minutes} min {!s.active && <span className="text-red-600">(hidden)</span>}</p>
          <button className="btn-outline" onClick={() => actions.toggleService(s.id)}>{s.active ? 'Hide' : 'Show'}</button>
        </div>
      ))}
    </div>
  )
}

function Slots() {
  const { db, user, actions } = useStore()
  const [f, setF] = useState({ date: isoDate(1), start: '12:00', end: '13:00' })
  const input = (key, label, type) => <input className="input" type={type} required aria-label={label} value={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })} />
  const slots = db.slots.filter((s) => s.providerId === user.id && slotStart(s) > new Date()).sort((a, b) => slotStart(a) - slotStart(b))
  const dates = [...new Set(slots.map((s) => s.date))]
  return (
    <div className="space-y-4">
      <form className="card grid gap-2 sm:grid-cols-4" onSubmit={(e) => { e.preventDefault(); actions.addSlot(f) }}>
        {input('date', 'Date', 'date')}{input('start', 'Start time', 'time')}{input('end', 'End time', 'time')}
        <button className="btn-primary">Add slot</button>
      </form>
      {slots.length === 0 && <Empty text="No upcoming slots." />}
      {dates.map((d) => (
        <div key={d} className="card">
          <h3 className="mb-2 font-semibold">{niceDate(d)}</h3>
          <div className="flex flex-wrap gap-2">
            {slots.filter((s) => s.date === d).map((s) => (
              <span key={s.id} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1 text-sm">
                {s.start} - {s.end}
                <button className="cursor-pointer text-red-500" onClick={() => actions.removeSlot(s.id)} aria-label={`Remove slot ${s.start}`}>×</button>
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function Profile({ profile }) {
  const { actions } = useStore()
  const [f, setF] = useState({ bio: profile.bio, area: profile.area, years: profile.years })
  return (
    <form className="card max-w-lg space-y-3" onSubmit={(e) => { e.preventDefault(); actions.saveProfile({ ...f, years: Number(f.years) }) }}>
      <label className="label">About<textarea className="input mt-1" rows={3} required value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} /></label>
      <label className="label">Service area<select className="input mt-1" value={f.area} onChange={(e) => setF({ ...f, area: e.target.value })}>{AREAS.map((a) => <option key={a}>{a}</option>)}</select></label>
      <label className="label">Years of experience<input className="input mt-1" type="number" min={0} max={60} value={f.years} onChange={(e) => setF({ ...f, years: e.target.value })} /></label>
      <button className="btn-primary">Save profile</button>
    </form>
  )
}

export default function ProviderDashboard() {
  const { db, user, actions, rating } = useStore()
  const [tab, setTab] = useState('Requests')
  const profile = db.providers.find((p) => p.id === user.id)
  const mine = db.bookings.filter((b) => b.providerId === user.id).sort((a, b) => b.id - a.id)
  const count = (s) => mine.filter((b) => b.status === s).length
  const act = (b, to, label, cls = 'btn-primary') => <button className={cls} onClick={() => actions.changeStatus(b.id, to)}>{label}</button>

  return (
    <div className="page">
      <div className="mb-4 flex flex-wrap items-center gap-3"><h1 className="text-3xl font-bold">{profile.name}</h1><Badge status={profile.status} /></div>
      {profile.status !== 'approved' && <p className="card mb-4 border-amber-300 bg-amber-50 text-sm">Your profile is hidden until an admin approves it.</p>}
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Pending requests" value={count('requested')} />
        <Stat label="Accepted / in progress" value={count('accepted') + count('in_progress')} />
        <Stat label="Completed" value={count('completed')} />
        <Stat label="Rating" value={rating(user.id).avg.toFixed(1)} />
      </div>
      <Tabs tabs={['Requests', 'Services', 'Slots', 'Profile']} active={tab} onChange={setTab} />
      {tab === 'Requests' && (
        <div className="space-y-4">
          {mine.length === 0 && <Empty text="No booking requests yet." />}
          {mine.map((b) => (
            <BookingCard key={b.id} booking={b}>
              {b.status === 'requested' && <>{act(b, 'accepted', 'Accept')}{act(b, 'rejected', 'Reject', 'btn-danger')}</>}
              {b.status === 'accepted' && <>{act(b, 'in_progress', 'Start work')}{act(b, 'cancelled', 'Cancel', 'btn-danger')}</>}
              {b.status === 'in_progress' && act(b, 'completed', 'Mark completed')}
            </BookingCard>
          ))}
        </div>
      )}
      {tab === 'Services' && <Services />}
      {tab === 'Slots' && <Slots />}
      {tab === 'Profile' && <Profile profile={profile} />}
    </div>
  )
}
