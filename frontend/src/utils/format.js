const currency = import.meta.env.VITE_CURRENCY || 'INR'
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 2, minimumFractionDigits: 0 })

export const formatMoney = (value) => money.format(value)

export const formatDateTime = (value) =>
  new Date(value).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })

export function eventStatus(event, now) {
  if (new Date(event.date_time).getTime() <= now) return 'started'
  return event.seats_available < 1 ? 'soldOut' : 'open'
}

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
