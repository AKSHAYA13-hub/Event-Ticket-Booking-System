import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, errorMessage } from '../api/client'
import { eventImage } from '../utils/eventMeta'
import { formatDateTime, formatMoney } from '../utils/format'
import { Alert } from './Feedback'
import { CalendarIcon, CheckIcon, CloseIcon, MinusIcon, PinIcon, PlusIcon } from './Icons'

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

  const step = (delta) => {
    const next = Math.min(Math.max((Number.isInteger(count) ? count : 0) + delta, 1), event.seats_available)
    setTickets(String(next))
    setError('')
  }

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
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-night/80 p-4 backdrop-blur-sm sm:items-center"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby="booking-title"
        className="animate-pop max-h-full w-full max-w-md overflow-y-auto rounded-3xl border border-line bg-surface shadow-2xl shadow-black/50">
        <div className="relative h-36">
          <img src={eventImage(event)} alt="" className="size-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-surface to-transparent" />
          <button type="button" aria-label="Close dialog" onClick={onClose}
            className="absolute top-3 right-3 grid size-9 place-items-center rounded-full bg-night/70 text-ink backdrop-blur hover:bg-night">
            <CloseIcon size={18} />
          </button>
        </div>
        <div className="space-y-5 px-6 pt-1 pb-6">
          <div className="space-y-2">
            <h2 id="booking-title" className="font-display text-2xl leading-tight font-bold">{event.name}</h2>
            <p className="space-y-1 text-sm text-muted">
              <span className="flex items-start gap-2"><PinIcon size={16} className="mt-0.5 shrink-0 text-sun" />{event.venue}</span>
              <span className="flex items-start gap-2"><CalendarIcon size={16} className="mt-0.5 shrink-0 text-sun" />{formatDateTime(event.date_time)}</span>
            </p>
          </div>
          {booking ? (
            <>
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-6 text-center">
                <span className="grid size-12 place-items-center rounded-full bg-emerald-400 text-night"><CheckIcon size={26} /></span>
                <Alert kind="success">
                  {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'} booked for {formatMoney(booking.total_price)}.
                </Alert>
              </div>
              <div className="flex justify-end gap-3">
                <button className="btn-secondary" onClick={onClose}>Close</button>
                <Link className="btn-primary" to="/bookings">View my bookings</Link>
              </div>
            </>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-5">
              <div className="field">
                <label htmlFor="ticket-count">Number of tickets</label>
                <div className="flex items-center gap-2">
                  <button type="button" className="btn-secondary !px-3" aria-label="Fewer tickets" onClick={() => step(-1)}><MinusIcon size={16} /></button>
                  <input id="ticket-count" autoFocus type="number" inputMode="numeric" min="1" max={event.seats_available}
                    className="!text-center !font-display !text-lg !font-bold" value={tickets}
                    onChange={(e) => { setTickets(e.target.value); setError('') }} />
                  <button type="button" className="btn-secondary !px-3" aria-label="More tickets" onClick={() => step(1)}><PlusIcon size={16} /></button>
                </div>
                <span className="text-xs font-normal">{formatMoney(event.ticket_price)} each, {event.seats_available} seats left</span>
              </div>
              <p className="flex items-center justify-between rounded-2xl border border-line bg-night/50 px-4 py-3">
                <span className="text-muted">Total</span>
                <strong className="font-display text-2xl font-extrabold text-sun">{valid ? formatMoney(count * event.ticket_price) : '-'}</strong>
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
    </div>
  )
}
