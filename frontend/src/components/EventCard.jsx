import { Link } from 'react-router-dom'
import { useNow } from '../hooks/useNow'
import { eventStatus, formatDateTime, formatMoney } from '../utils/format'

const STUB_COLORS = {
  concert: 'bg-fuchsia-800', conference: 'bg-sky-800', sports: 'bg-emerald-800', theatre: 'bg-rose-800',
}
const BUTTON_LABELS = { open: 'Book', soldOut: 'Sold out', started: 'Already started' }

export default function EventCard({ event, onBook }) {
  const status = eventStatus(event, useNow())
  const date = new Date(event.date_time)

  return (
    <article className="flex overflow-hidden rounded-2xl bg-white shadow-lg shadow-ink/10">
      <div className={`flex w-24 shrink-0 flex-col items-center justify-center text-white ${STUB_COLORS[event.category.toLowerCase()] ?? 'bg-ink'}`}>
        <span className="font-display text-4xl font-extrabold">{date.getDate()}</span>
        <span className="font-medium">{date.toLocaleString('en-GB', { month: 'short' })}</span>
        <span className="text-sm text-white/75">{date.getFullYear()}</span>
      </div>
      <div className="ticket-tear flex min-w-0 flex-1 flex-col gap-2 p-4">
        <p className="text-sm capitalize text-ink/60">{event.category}</p>
        <h2 className="font-display text-xl font-bold break-words">
          <Link to={`/events/${event.id}`} className="hover:underline">{event.name}</Link>
        </h2>
        <p className="text-sm text-ink/70 break-words">{event.venue}<br />{formatDateTime(event.date_time)}</p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-2">
          <p>
            <span className="block font-display text-lg font-bold">{formatMoney(event.ticket_price)}</span>
            <span className="text-sm text-ink/60">{event.seats_available} seats left</span>
          </p>
          <button className="btn-primary" disabled={status !== 'open'} onClick={() => onBook(event)}>
            {BUTTON_LABELS[status]}
          </button>
        </div>
      </div>
    </article>
  )
}
