import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Bell, Menu, X } from 'lucide-react'
import { useStore } from '../lib/store'

export default function Layout() {
  const { user, db, actions, toast } = useStore()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  useEffect(() => { setOpen(false); window.scrollTo(0, 0) }, [pathname])

  const unread = db.notifications.filter((n) => n.userId === user?.id && !n.read).length
  const links = [
    ['/', 'Home'],
    ['/providers', 'Find services'],
    user?.role === 'customer' && ['/bookings', 'My bookings'],
    user?.role === 'provider' && ['/provider', 'Dashboard'],
    user?.role === 'admin' && ['/admin', 'Admin'],
  ].filter(Boolean)
  const linkClass = ({ isActive }) => `rounded-md px-3 py-2 text-sm font-medium ${isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:text-white'}`

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 bg-ink">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="font-display text-xl font-bold text-white">Serve<span className="text-sun">Ease</span></Link>
          <nav className="hidden gap-1 md:flex">
            {links.map(([to, label]) => <NavLink key={to} to={to} end className={linkClass}>{label}</NavLink>)}
          </nav>
          <div className="flex items-center gap-2">
            {user ? (
              <>
                <Link to="/notifications" className="relative p-2 text-slate-300 hover:text-white" aria-label={`Notifications, ${unread} unread`}>
                  <Bell size={20} />
                  {unread > 0 && <span className="absolute right-0 top-0 rounded-full bg-sun px-1.5 text-[10px] font-bold text-ink">{unread}</span>}
                </Link>
                <button className="btn hidden text-slate-300 hover:text-white md:inline-flex" onClick={() => { actions.logout(); navigate('/') }}>Log out</button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn hidden text-slate-200 sm:inline-flex">Log in</Link>
                <Link to="/register" className="btn bg-sun text-ink hover:brightness-95">Sign up</Link>
              </>
            )}
            <button className="p-2 text-white md:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {open && (
          <nav className="flex flex-col gap-1 border-t border-white/10 px-4 py-3 md:hidden">
            {links.map(([to, label]) => <NavLink key={to} to={to} end className={linkClass}>{label}</NavLink>)}
            {user
              ? <button className="px-3 py-2 text-left text-sm text-slate-300" onClick={() => { actions.logout(); setOpen(false); navigate('/') }}>Log out</button>
              : <NavLink to="/login" className={linkClass}>Log in</NavLink>}
          </nav>
        )}
      </header>

      <main className="flex-1"><Outlet /></main>

      <footer className="mt-10 bg-ink text-sm text-slate-400">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6">
          <p>ServeEase demo project. All providers, reviews and prices are sample data.</p>
          <button className="cursor-pointer underline hover:text-white" onClick={actions.reset}>Reset demo data</button>
        </div>
      </footer>

      {toast && (
        <div role="status" className={`fixed bottom-4 left-1/2 z-30 w-[min(92vw,26rem)] -translate-x-1/2 rounded-xl px-4 py-3 text-center text-sm font-medium text-white shadow-lg ${toast.type === 'error' ? 'bg-red-600' : 'bg-brand-dark'}`}>
          {toast.text}
        </div>
      )}
    </div>
  )
}
