// Sample data only. All names, reviews and prices are fictional.
import { isoDate } from './dates'

export const AREAS = ['Sardarpura', 'Shastri Nagar', 'Ratanada', 'Paota']

export function createSeed() {
  const users = [
    { id: 1, name: 'Admin', email: 'admin@demo.test', password: 'demo1234', role: 'admin', active: true },
    { id: 2, name: 'Demo Customer', email: 'customer@demo.test', password: 'demo1234', role: 'customer', active: true },
    { id: 3, name: 'Sample Electricals', email: 'provider@demo.test', password: 'demo1234', role: 'provider', active: true },
  ]
  const categories = [
    { id: 1, name: 'Electrician', icon: 'Zap', active: true },
    { id: 2, name: 'Plumber', icon: 'Wrench', active: true },
    { id: 3, name: 'Cleaning', icon: 'Sparkles', active: true },
    { id: 4, name: 'AC & Appliance', icon: 'AirVent', active: true },
    { id: 5, name: 'Painting', icon: 'Paintbrush', active: true },
    { id: 6, name: 'Carpenter', icon: 'Hammer', active: true },
  ]
  const raw = [
    [3, 'Sample Electricals', 1, 'Sardarpura', 6, 'approved', [['Fan repair', 299, 60], ['Wiring check', 499, 60], ['Switchboard fitting', 699, 90]]],
    [4, 'Demo Plumbing Works', 2, 'Shastri Nagar', 8, 'approved', [['Tap leak fix', 249, 60], ['Pipe replacement', 899, 120]]],
    [5, 'Example Clean Co', 3, 'Ratanada', 3, 'approved', [['Deep home cleaning', 1499, 180], ['Kitchen cleaning', 699, 90]]],
    [6, 'Test Cooling Services', 4, 'Paota', 5, 'approved', [['AC service', 549, 60], ['Washing machine repair', 449, 60]]],
    [7, 'Placeholder Painters', 5, 'Sardarpura', 10, 'approved', [['Single room painting', 2499, 240]]],
    [8, 'Sample Woodcraft', 6, 'Ratanada', 4, 'approved', [['Door and lock repair', 399, 60], ['Furniture assembly', 599, 90]]],
    [9, 'Demo Spark Services', 1, 'Paota', 2, 'pending', [['Inverter setup', 799, 90]]],
  ]
  const providers = []
  const services = []
  raw.forEach(([userId, name, categoryId, area, years, status, list]) => {
    if (userId !== 3) users.push({ id: userId, name, email: `p${userId}@demo.test`, password: 'demo1234', role: 'provider', active: true })
    providers.push({ id: userId, userId, name, categoryId, area, years, status, bio: `Sample profile: ${years} years of work around ${area}.` })
    list.forEach(([title, price, minutes]) => services.push({ id: services.length + 1, providerId: userId, title, price, minutes, active: true }))
  })
  const slots = []
  providers.filter((p) => p.status === 'approved').forEach((p) => {
    for (let day = 0; day < 7; day++) {
      ;['09:00', '11:00', '14:00', '17:00'].forEach((start) => {
        const end = `${String(Number(start.slice(0, 2)) + 1).padStart(2, '0')}:00`
        slots.push({ id: slots.length + 1, providerId: p.id, date: isoDate(day), start, end })
      })
    }
  })
  const slotOf = (providerId, day, start) => slots.find((s) => s.providerId === providerId && s.date === isoDate(day) && s.start === start).id
  const mk = (id, serviceId, slotId, status) => {
    const service = services.find((s) => s.id === serviceId)
    return {
      id, customerId: 2, providerId: service.providerId, serviceId, slotId, status,
      price: service.price, address: '12, Sample Street, Sardarpura', notes: '',
      history: [{ status, by: 'Sample data', at: new Date().toISOString() }],
    }
  }
  const bookings = [
    mk(101, 1, slotOf(3, 0, '17:00'), 'accepted'),
    mk(102, 2, slotOf(3, 2, '11:00'), 'requested'),
    mk(103, 4, slotOf(4, 1, '09:00'), 'completed'),
  ]
  const reviews = [
    { id: 1, providerId: 3, customerName: 'Sample reviewer', rating: 5, comment: 'Sample review: arrived on time.', bookingId: null },
    { id: 2, providerId: 3, customerName: 'Sample reviewer', rating: 4, comment: 'Sample review: good work.', bookingId: null },
    { id: 3, providerId: 4, customerName: 'Sample reviewer', rating: 4, comment: 'Sample review: fixed the leak.', bookingId: null },
    { id: 4, providerId: 5, customerName: 'Sample reviewer', rating: 5, comment: 'Sample review: very neat.', bookingId: null },
    { id: 5, providerId: 6, customerName: 'Sample reviewer', rating: 3, comment: 'Sample review: slightly late.', bookingId: null },
  ]
  return { users, categories, providers, services, slots, bookings, reviews, complaints: [], notifications: [], sessionId: null }
}
