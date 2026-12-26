import { useState } from 'react'
import { useStore } from '../lib/store'
import { Badge, Empty, Stat, Tabs } from '../components/ui'
import { BookingCard } from './Bookings'

function Complaint({ complaint }) {
  const { actions } = useStore()
  const [text, setText] = useState('')
  return (
    <div className="card space-y-2">
      <p className="flex justify-between gap-2"><b className="text-ink">Booking #{complaint.bookingId} · {complaint.by}</b><Badge status={complaint.status} /></p>
      <p className="text-sm">{complaint.text}</p>
      {complaint.status === 'open' ? (
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); actions.resolveComplaint(complaint.id, text.trim()) }}>
          <input className="input" required minLength={5} placeholder="Resolution" value={text} onChange={(e) => setText(e.target.value)} aria-label="Resolution" />
          <button className="btn-primary shrink-0">Resolve</button>
        </form>
      ) : <p className="text-sm text-green-700">{complaint.resolution}</p>}
    </div>
  )
}

export default function AdminDashboard() {
  const { db, actions } = useStore()
  const [tab, setTab] = useState('Providers')
  const [name, setName] = useState('')
  const [status, setStatus] = useState('')
  const bookings = db.bookings.filter((b) => !status || b.status === status).sort((a, b) => b.id - a.id)

  return (
    <div className="page">
      <h1 className="mb-4 text-3xl font-bold">Admin dashboard</h1>
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Pending approvals" value={db.providers.filter((p) => p.status === 'pending').length} />
        <Stat label="Users" value={db.users.length} />
        <Stat label="Bookings" value={db.bookings.length} />
        <Stat label="Open complaints" value={db.complaints.filter((c) => c.status === 'open').length} />
      </div>
      <Tabs tabs={['Providers', 'Users', 'Categories', 'Bookings', 'Complaints']} active={tab} onChange={setTab} />

      {tab === 'Providers' && (
        <div className="space-y-3">
          {[...db.providers].sort((a, b) => (a.status === 'pending' ? -1 : 0) - (b.status === 'pending' ? -1 : 0)).map((p) => (
            <div key={p.id} className="card flex flex-wrap items-center justify-between gap-3">
              <p><b className="text-ink">{p.name}</b> · {db.categories.find((c) => c.id === p.categoryId)?.name} · {p.area}</p>
              <div className="flex items-center gap-2">
                <Badge status={p.status} />
                {p.status !== 'approved' && <button className="btn-primary" onClick={() => actions.setApproval(p.id, 'approved')}>Approve</button>}
                {p.status !== 'rejected' && <button className="btn-danger" onClick={() => actions.setApproval(p.id, 'rejected')}>Reject</button>}
              </div>
            </div>
          ))}
        </div>
      )}
      {tab === 'Users' && (
        <div className="space-y-3">
          {db.users.map((u) => (
            <div key={u.id} className="card flex flex-wrap items-center justify-between gap-3">
              <p><b className="text-ink">{u.name}</b> · {u.email} · <span className="capitalize">{u.role}</span></p>
              {u.role !== 'admin' && <button className={u.active ? 'btn-danger' : 'btn-primary'} onClick={() => actions.toggleUser(u.id)}>{u.active ? 'Deactivate' : 'Activate'}</button>}
            </div>
          ))}
        </div>
      )}
      {tab === 'Categories' && (
        <div className="space-y-3">
          <form className="card flex gap-2" onSubmit={(e) => { e.preventDefault(); if (actions.addCategory(name.trim())) setName('') }}>
            <input className="input" required minLength={3} placeholder="New category name" value={name} onChange={(e) => setName(e.target.value)} aria-label="New category" />
            <button className="btn-primary shrink-0">Add</button>
          </form>
          {db.categories.map((c) => (
            <div key={c.id} className="card flex items-center justify-between">
              <b className="text-ink">{c.name}</b>
              <button className="btn-outline" onClick={() => actions.toggleCategory(c.id)}>{c.active ? 'Disable' : 'Enable'}</button>
            </div>
          ))}
        </div>
      )}
      {tab === 'Bookings' && (
        <div className="space-y-3">
          <select className="input max-w-xs" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
            <option value="">All statuses</option>
            {['requested', 'accepted', 'in_progress', 'completed', 'rejected', 'cancelled'].map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
          </select>
          {bookings.length === 0 && <Empty text="No bookings with this status." />}
          {bookings.map((b) => (
            <BookingCard key={b.id} booking={b}>
              {['requested', 'accepted'].includes(b.status) && <button className="btn-danger" onClick={() => actions.changeStatus(b.id, 'cancelled')}>Cancel booking</button>}
            </BookingCard>
          ))}
        </div>
      )}
      {tab === 'Complaints' && (
        <div className="space-y-3">
          {db.complaints.length === 0 && <Empty text="No complaints." />}
          {db.complaints.map((c) => <Complaint key={c.id} complaint={c} />)}
        </div>
      )}
    </div>
  )
}
