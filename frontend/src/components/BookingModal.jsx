import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, errorMessage } from '../api/client'
import { formatDateTime, formatMoney } from '../utils/format'
import { Alert } from './Feedback'

export default function BookingModal({ event, onClose, onBooked }) {
  const [tickets, setTickets] = useState('1')
  const [error, setError] = useState('')
  const [booking, setBooking] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const closeOnEscape = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [onClose])

  const count = Number(tickets)
  const valid = Number.isInteger(count) && count >= 1 && count <= event.seats_available

  const submit = async (e) => {
    e.preventDefault()
    if (!valid) return setError(`Enter a whole number from 1 to ${event.seats_available}.`)
    setError('')
    setBusy(true)
    try {
      setBooking(await api.book(event.id, count))
      onBooked()
    } catch (failure) {
      setError(errorMessage(failure))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-20 flex items-end justify-center bg-ink/60 p-4 sm:items-center">
      <div role="dialog" aria-modal="true" aria-labelledby="booking-title" className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6">
        <div>
          <h2 id="booking-title" className="font-display text-2xl font-bold">{event.name}</h2>
          <p className="text-sm text-ink/70">{event.venue}, {formatDateTime(event.date_time)}</p>
        </div>
        {booking ? (
          <>
            <Alert kind="success">
              {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'} booked for {formatMoney(booking.total_price)}.
            </Alert>
            <div className="flex justify-end gap-3">
              <button className="btn-secondary" onClick={onClose}>Close</button>
              <Link className="btn-primary" to="/bookings">View my bookings</Link>
            </div>
          </>
        ) : (
          <form onSubmit={submit} noValidate className="space-y-4">
            <label className="field">
              Number of tickets
              <input autoFocus type="number" inputMode="numeric" min="1" max={event.seats_available}
                value={tickets} onChange={(e) => { setTickets(e.target.value); setError('') }} />
            </label>
            <p className="flex justify-between">
              <span>Total</span>
              <strong>{valid ? formatMoney(count * event.ticket_price) : '-'}</strong>
            </p>
            <Alert>{error}</Alert>
            <div className="flex justify-end gap-3">
              <button type="button" className="btn-secondary" onClick={onClose}>Close</button>
              <button className="btn-primary" disabled={busy}>{busy ? 'Booking…' : 'Confirm booking'}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
