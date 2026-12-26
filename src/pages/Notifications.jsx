import { useStore } from '../lib/store'
import { Empty } from '../components/ui'

export default function Notifications() {
  const { db, user, actions } = useStore()
  const list = db.notifications.filter((n) => n.userId === user.id)
  return (
    <div className="page max-w-2xl">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Notifications</h1>
        {list.some((n) => !n.read) && <button className="btn-outline" onClick={actions.readAll}>Mark all read</button>}
      </div>
      <div className="space-y-3">
        {list.length === 0 && <Empty text="No notifications yet." />}
        {list.map((n) => (
          <div key={n.id} className={`card ${n.read ? '' : 'border-brand bg-teal-50'}`}>
            <p className="text-ink">{n.text}</p>
            <p className="text-xs text-slate-400">{new Date(n.at).toLocaleString('en-IN')}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
