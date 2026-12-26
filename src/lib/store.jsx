// Mock backend kept in localStorage. Replace these actions with API calls later.
import { createContext, useContext, useEffect, useState } from 'react'
import { createSeed } from './seed'
import { isoDate, slotStart } from './dates'

const KEY = 'serveease-demo-v1'
const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)
export const ACTIVE = ['accepted', 'in_progress']
const nextId = (list) => list.reduce((m, x) => Math.max(m, x.id), 0) + 1

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    if (saved?.users) return saved
  } catch { /* storage blocked or corrupted: start fresh */ }
  return createSeed()
}

export function StoreProvider({ children }) {
  const [db, setDb] = useState(load)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(db)) } catch { /* ignore */ }
  }, [db])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(t)
  }, [toast])

  const user = db.users.find((u) => u.id === db.sessionId && u.active) || null

  // Every action edits a copy; returning a string means it was refused.
  const run = (fn, success) => {
    const draft = structuredClone(db)
    const error = fn(draft)
    if (error) {
      setToast({ type: 'error', text: error })
      return false
    }
    setDb(draft)
    if (success) setToast({ type: 'ok', text: success })
    return true
  }
  const notify = (d, userId, text) => d.notifications.unshift({ id: nextId(d.notifications), userId, text, read: false, at: new Date().toISOString() })

  const actions = {
    login: (email, password) =>
      run((d) => {
        const u = d.users.find((x) => x.email === email.trim().toLowerCase() && x.password === password)
        if (!u) return 'Wrong email or password'
        if (!u.active) return 'This account is deactivated'
        d.sessionId = u.id
      }, 'Logged in'),
    register: ({ name, email, password, role, categoryId, area }) =>
      run((d) => {
        const mail = email.trim().toLowerCase()
        if (d.users.some((u) => u.email === mail)) return 'Email is already registered'
        const id = nextId(d.users)
        d.users.push({ id, name: name.trim(), email: mail, password, role, active: true })
        if (role === 'provider')
          d.providers.push({ id, userId: id, name: name.trim(), categoryId: Number(categoryId), area, years: 0, status: 'pending', bio: 'New provider.' })
        d.sessionId = id
      }, 'Account created'),
    logout: () => run((d) => { d.sessionId = null }),
    reset: () => { setDb(createSeed()); setToast({ type: 'ok', text: 'Demo data reset' }) },

    requestBooking: ({ serviceId, slotId, address, notes }) =>
      run((d) => {
        if (user?.role !== 'customer') return 'Log in as a customer to book'
        const service = d.services.find((s) => s.id === serviceId && s.active)
        const slot = d.slots.find((s) => s.id === slotId)
        if (!service || !slot || slot.providerId !== service.providerId) return 'Invalid service or slot'
        if (slotStart(slot) <= new Date()) return 'This slot is already in the past'
        if (d.bookings.some((b) => b.slotId === slotId && ACTIVE.includes(b.status))) return 'This slot is already booked'
        if (d.bookings.some((b) => b.slotId === slotId && b.customerId === user.id && b.status === 'requested')) return 'You already requested this slot'
        d.bookings.push({
          id: nextId(d.bookings), customerId: user.id, providerId: service.providerId, serviceId, slotId,
          status: 'requested', price: service.price, address, notes,
          history: [{ status: 'requested', by: user.name, at: new Date().toISOString() }],
        })
        notify(d, service.providerId, `New request for ${service.title}`)
      }, 'Booking requested. Pay after service.'),

    changeStatus: (bookingId, to) =>
      run((d) => {
        const b = d.bookings.find((x) => x.id === bookingId)
        const slot = d.slots.find((s) => s.id === b.slotId)
        const isProvider = user?.role === 'provider' && b.providerId === user.id
        const isCustomer = user?.role === 'customer' && b.customerId === user.id
        const isAdmin = user?.role === 'admin'
        const flow = { requested: ['accepted', 'rejected', 'cancelled'], accepted: ['in_progress', 'cancelled'], in_progress: ['completed'] }
        if (!flow[b.status]?.includes(to)) return 'This status change is not allowed'
        if (to !== 'cancelled' && !isProvider) return 'Only the provider can do this'
        if (to === 'cancelled') {
          if (!isAdmin && !isProvider && !isCustomer) return 'Not allowed'
          if (isProvider && b.status === 'requested') return 'Use Reject for new requests'
          if (isCustomer && b.status === 'accepted' && slotStart(slot) - new Date() < 2 * 3600e3)
            return 'Accepted bookings can be cancelled only up to 2 hours before the slot'
          if (isProvider && slotStart(slot) <= new Date()) return 'The slot has already started'
        }
        if (to === 'accepted') {
          if (slotStart(slot) <= new Date()) return 'This slot is already in the past'
          if (d.bookings.some((x) => x.id !== b.id && x.slotId === b.slotId && ACTIVE.includes(x.status)))
            return 'Conflict: another booking is already accepted for this slot'
          d.bookings
            .filter((x) => x.id !== b.id && x.slotId === b.slotId && x.status === 'requested')
            .forEach((x) => {
              x.status = 'rejected'
              x.history.push({ status: 'rejected', by: 'System', at: new Date().toISOString() })
              notify(d, x.customerId, 'Your request was rejected: the slot was taken')
            })
        }
        if (to === 'in_progress' && slot.date !== isoDate()) return 'Work can start only on the booking date'
        b.status = to
        b.history.push({ status: to, by: user.name, at: new Date().toISOString() })
        const title = d.services.find((s) => s.id === b.serviceId)?.title
        const targets = isAdmin ? [b.customerId, b.providerId] : [isCustomer ? b.providerId : b.customerId]
        targets.forEach((id) => notify(d, id, `${title}: ${to.replace('_', ' ')}`))
      }, `Booking ${to.replace('_', ' ')}`),

    addReview: (bookingId, rating, comment) =>
      run((d) => {
        const b = d.bookings.find((x) => x.id === bookingId)
        if (b.customerId !== user?.id || b.status !== 'completed') return 'Only completed bookings can be reviewed'
        if (d.reviews.some((r) => r.bookingId === bookingId)) return 'Already reviewed'
        d.reviews.push({ id: nextId(d.reviews), bookingId, providerId: b.providerId, customerName: user.name, rating, comment })
      }, 'Review submitted'),
    addComplaint: (bookingId, text) =>
      run((d) => {
        d.complaints.push({ id: nextId(d.complaints), bookingId, by: user.name, byId: user.id, text, status: 'open', resolution: '' })
      }, 'Complaint sent to admin'),

    addService: (data) =>
      run((d) => { d.services.push({ id: nextId(d.services), providerId: user.id, active: true, ...data }) }, 'Service added'),
    toggleService: (id) =>
      run((d) => { const s = d.services.find((x) => x.id === id && x.providerId === user.id); s.active = !s.active }),
    addSlot: ({ date, start, end }) =>
      run((d) => {
        if (d.providers.find((p) => p.id === user.id)?.status !== 'approved') return 'Admin approval is needed before adding slots'
        if (start >= end) return 'End time must be after start time'
        if (slotStart({ date, start }) <= new Date()) return 'Choose a future time'
        if (d.slots.some((s) => s.providerId === user.id && s.date === date && start < s.end && end > s.start))
          return 'This overlaps one of your slots'
        d.slots.push({ id: nextId(d.slots), providerId: user.id, date, start, end })
      }, 'Slot added'),
    removeSlot: (id) =>
      run((d) => {
        if (d.bookings.some((b) => b.slotId === id)) return 'This slot has bookings and cannot be removed'
        d.slots = d.slots.filter((s) => !(s.id === id && s.providerId === user.id))
      }, 'Slot removed'),
    saveProfile: (data) =>
      run((d) => { Object.assign(d.providers.find((p) => p.id === user.id), data) }, 'Profile saved'),

    setApproval: (id, status) =>
      run((d) => { d.providers.find((p) => p.id === id).status = status; notify(d, id, `Your profile was ${status}`) }, `Provider ${status}`),
    toggleUser: (id) =>
      run((d) => { const u = d.users.find((x) => x.id === id); u.active = !u.active }, 'User updated'),
    addCategory: (name) =>
      run((d) => {
        if (d.categories.some((c) => c.name.toLowerCase() === name.toLowerCase())) return 'Category already exists'
        d.categories.push({ id: nextId(d.categories), name, icon: 'Wrench', active: true })
      }, 'Category added'),
    toggleCategory: (id) => run((d) => { const c = d.categories.find((x) => x.id === id); c.active = !c.active }),
    resolveComplaint: (id, resolution) =>
      run((d) => {
        const c = d.complaints.find((x) => x.id === id)
        Object.assign(c, { status: 'resolved', resolution })
        notify(d, c.byId, `Complaint resolved: ${resolution}`)
      }, 'Complaint resolved'),
    readAll: () => run((d) => { d.notifications.filter((n) => n.userId === user.id).forEach((n) => (n.read = true)) }),
  }

  const rating = (providerId) => {
    const list = db.reviews.filter((r) => r.providerId === providerId)
    return { count: list.length, avg: list.length ? list.reduce((a, r) => a + r.rating, 0) / list.length : 0 }
  }
  const isPublic = (p) => p.status === 'approved' && db.users.find((u) => u.id === p.userId)?.active

  return <Ctx.Provider value={{ db, user, actions, toast, rating, isPublic }}>{children}</Ctx.Provider>
}
