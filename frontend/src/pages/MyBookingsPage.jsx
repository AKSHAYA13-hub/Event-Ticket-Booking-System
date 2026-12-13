import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api, errorMessage } from '../api/client'
import { Alert, AsyncContent, EmptyState } from '../components/Feedback'
import { CalendarIcon, PinIcon } from '../components/Icons'
import { useAsync } from '../hooks/useAsync'
import { eventImage } from '../utils/eventMeta'
import { formatDateTime, formatMoney } from '../utils/format'

const STATUS_STYLE = {
  confirmed: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300',
  cancelled: 'border-white/15 bg-white/5 text-muted',
}

export default function MyBookingsPage() {
  const bookings = useAsync(() => api.myBookings())
  const [confirming, setConfirming] = useState(null)
  const [notice, setNotice] = useState({ kind: 'success', text: '' })

  const cancel = async (id) => {
    try {
      await api.cancelBooking(id)
      setNotice({ kind: 'success', text: 'Booking cancelled. The seats are available again.' })
    } catch (failure) {
      setNotice({ kind: 'error', text: errorMessage(failure) })
    }
    setConfirming(null)
    bookings.reload()
  }

  return (
    <div className="container-x space-y-8 py-12">
      <div>
        <p className="eyebrow">Your tickets</p>
        <h1 className="mt-1 font-display text-4xl font-extrabold">My Bookings</h1>
      </div>
      <Alert kind={notice.kind}>{notice.text}</Alert>
      <AsyncContent state={bookings}>
        {(list) => list.length === 0 ? (
          <EmptyState title="You have no bookings yet">
            <Link to="/" className="font-semibold text-sun hover:underline">Browse events</Link>
          </EmptyState>
        ) : (
          <ul className="space-y-5">
            {list.map((booking) => (
              <li key={booking.id} className={`card card-lift flex flex-col overflow-hidden sm:flex-row ${booking.status === 'cancelled' ? 'opacity-70' : ''}`}>
                <img src={eventImage(booking.event)} alt="" loading="lazy" className="h-36 w-full object-cover sm:h-auto sm:w-52" />
                <div className="ticket-tear flex min-w-0 flex-1 flex-col gap-4 p-5 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className={`rounded-full border px-3 py-0.5 text-xs font-semibold tracking-wide uppercase ${STATUS_STYLE[booking.status] ?? STATUS_STYLE.cancelled}`}>
                        {booking.status}
                      </span>
                      <span className="text-xs text-muted">Booking #{booking.id}</span>
                    </div>
                    <h2 className="font-display text-xl font-bold break-words">
                      <Link to={`/events/${booking.event.id}`} className="hover:text-sun">{booking.event.name}</Link>
                    </h2>
                    <p className="flex flex-col gap-1 text-sm text-muted">
                      <span className="flex items-center gap-2"><PinIcon size={15} className="text-sun" />{booking.event.venue}</span>
                      <span className="flex items-center gap-2"><CalendarIcon size={15} className="text-sun" />{formatDateTime(booking.event.date_time)}</span>
                    </p>
                    <p className="text-sm">
                      {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}, <strong className="text-sun">{formatMoney(booking.total_price)}</strong>. Booked {formatDateTime(booking.booked_at)}.
                    </p>
                  </div>
                  {booking.can_cancel && (confirming === booking.id ? (
                    <div className="flex flex-wrap gap-2">
                      <button className="btn-danger" onClick={() => cancel(booking.id)}>Yes, cancel it</button>
                      <button className="btn-secondary" onClick={() => setConfirming(null)}>Keep it</button>
                    </div>
                  ) : (
                    <button className="btn-secondary" onClick={() => setConfirming(booking.id)}>Cancel booking</button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </AsyncContent>
    </div>
  )
}
