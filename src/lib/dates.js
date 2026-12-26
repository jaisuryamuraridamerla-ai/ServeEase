const pad = (n) => String(n).padStart(2, '0')

export const isoDate = (offset = 0) => {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export const slotStart = (slot) => new Date(`${slot.date}T${slot.start}:00`)

export const niceDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
