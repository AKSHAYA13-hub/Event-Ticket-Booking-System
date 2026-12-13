import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api, errorMessage } from '../api/client'
import { Alert, AsyncContent, EmptyState } from '../components/Feedback'
import { useAsync } from '../hooks/useAsync'
import { formatDateTime, formatMoney } from '../utils/format'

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
    <div className="space-y-5">
      <h1 className="font-display text-3xl font-extrabold">My Bookings</h1>
      <Alert kind={notice.kind}>{notice.text}</Alert>
      <AsyncContent state={bookings}>
        {(list) => list.length === 0 ? (
          <EmptyState title="You have no bookings yet">
            <Link to="/" className="font-semibold underline">Browse events</Link>
          </EmptyState>
        ) : (
          <ul className="space-y-4">
            {list.map((booking) => (
              <li key={booking.id} className="flex flex-col gap-3 rounded-2xl bg-white p-5 shadow-lg shadow-ink/10 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-xl font-bold break-words">{booking.event.name}</h2>
                  <p className="text-sm text-ink/70">{booking.event.venue}, {formatDateTime(booking.event.date_time)}</p>
                  <p className="mt-1 text-sm">
                    {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}, {formatMoney(booking.total_price)}. Booked {formatDateTime(booking.booked_at)}.
                  </p>
                </div>
                <span className={`self-start rounded-full px-3 py-1 text-sm font-semibold capitalize sm:self-center ${booking.status === 'confirmed' ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-200 text-slate-700'}`}>
                  {booking.status}
                </span>
                {booking.can_cancel && (confirming === booking.id ? (
                  <div className="flex gap-2">
                    <button className="btn-danger" onClick={() => cancel(booking.id)}>Yes, cancel it</button>
                    <button className="btn-secondary" onClick={() => setConfirming(null)}>Keep it</button>
                  </div>
                ) : (
                  <button className="btn-secondary" onClick={() => setConfirming(booking.id)}>Cancel booking</button>
                ))}
              </li>
            ))}
          </ul>
        )}
      </AsyncContent>
    </div>
  )
}
