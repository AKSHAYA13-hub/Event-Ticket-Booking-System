const currency = import.meta.env.VITE_CURRENCY || 'INR'
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 2, minimumFractionDigits: 0 })

export const formatMoney = (value) => money.format(value)

export const formatDateTime = (value) =>
  new Date(value).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })

/** The pieces the cards show separately: weekday, day, month, year and time. */
export function dateParts(value) {
  const date = new Date(value)
  return {
    weekday: date.toLocaleString('en-GB', { weekday: 'long' }),
    day: date.getDate(),
    month: date.toLocaleString('en-GB', { month: 'short' }),
    year: date.getFullYear(),
    time: date.toLocaleString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true }),
  }
}

export function eventStatus(event, now) {
  if (new Date(event.date_time).getTime() <= now) return 'started'
  return event.seats_available < 1 ? 'soldOut' : 'open'
}

/** Few seats left: used to nudge people to book. */
export const isSellingFast = (event) => event.seats_available > 0 && event.seats_available <= 25

/** Drops blank filters and turns the two dates into a range covering whole local days. */
export function buildSearchParams(filters) {
  const params = {}
  for (const [key, raw] of Object.entries(filters)) {
    const value = String(raw).trim()
    if (value) params[key] = value
  }
  if (params.date_from) params.date_from = new Date(`${params.date_from}T00:00:00`).toISOString()
  if (params.date_to) params.date_to = new Date(`${params.date_to}T23:59:59.999`).toISOString()
  return params
}

/** ISO string -> the local value an <input type="datetime-local"> expects. */
export function toLocalInput(value) {
  const date = new Date(value)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}
