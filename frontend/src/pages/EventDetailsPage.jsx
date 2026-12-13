import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api/client'
import BookingModal from '../components/BookingModal'
import { CategoryBadge } from '../components/EventCard'
import { AsyncContent } from '../components/Feedback'
import { ArrowIcon, CalendarIcon, ClockIcon, PinIcon, SeatIcon, TicketIcon } from '../components/Icons'
import { useAsync } from '../hooks/useAsync'
import { useNow } from '../hooks/useNow'
import { eventImage } from '../utils/eventMeta'
import { dateParts, eventStatus, formatMoney, isSellingFast } from '../utils/format'

const BUTTON_LABELS = { open: 'Book Now', soldOut: 'Sold out', started: 'Already started' }

function Fact({ icon: Icon, label, children }) {
  return (
    <div className="flex gap-4 rounded-2xl border border-line bg-white/[0.04] p-4">
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sun/15 text-sun"><Icon size={20} /></span>
      <div className="min-w-0">
        <dt className="text-xs font-semibold tracking-wider text-muted uppercase">{label}</dt>
        <dd className="mt-0.5 font-medium break-words">{children}</dd>
      </div>
    </div>
  )
}

function Details({ event, onBook }) {
  const status = eventStatus(event, useNow())
  const { weekday, day, month, year, time } = dateParts(event.date_time)
  const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${event.venue}, Hyderabad`)}`

  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-line">
        <img src={eventImage(event)} alt="" className="absolute inset-0 -z-20 size-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/80 to-night/30" />
        <div className="container-x flex min-h-[360px] flex-col justify-end gap-4 pt-10 pb-10 sm:min-h-[440px]">
          <Link to="/" className="mb-auto inline-flex w-fit items-center gap-2 rounded-full bg-night/60 px-4 py-2 text-sm font-semibold backdrop-blur hover:bg-night">
            <ArrowIcon size={16} className="rotate-180" /> Back to all events
          </Link>
          <CategoryBadge category={event.category} />
          <h1 className="reveal max-w-3xl font-display text-4xl leading-tight font-extrabold break-words sm:text-6xl">{event.name}</h1>
          <p className="text-lg text-ink/85">{weekday}, {day} {month} {year} at {time}</p>
        </div>
      </section>

      <div className="container-x grid gap-8 py-12 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <div>
            <p className="eyebrow">At a glance</p>
            <h2 className="mt-1 font-display text-2xl font-bold">Event details</h2>
          </div>
          <dl className="grid gap-4 sm:grid-cols-2">
            <Fact icon={CalendarIcon} label="Date">{weekday}, {day} {month} {year}</Fact>
            <Fact icon={ClockIcon} label="Time">{time}</Fact>
            <Fact icon={PinIcon} label="Venue">
              {event.venue}
              <a href={mapLink} target="_blank" rel="noreferrer" className="mt-1 block text-sm text-sun hover:underline">View on map</a>
            </Fact>
            <Fact icon={TicketIcon} label="Event code">{event.code}</Fact>
          </dl>
          <div className="card space-y-2 p-6">
            <h3 className="font-display text-lg font-bold">Good to know</h3>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted marker:text-sun">
              <li>Category: <span className="text-ink capitalize">{event.category}</span></li>
              <li>You can cancel a booking any time before the event starts, and the seats go back on sale.</li>
              <li>Tickets are confirmed instantly and appear in My Bookings.</li>
            </ul>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card space-y-5 p-6">
            <div>
              <p className="text-sm text-muted">Ticket price</p>
              <p className="font-display text-4xl font-extrabold">{formatMoney(event.ticket_price)}</p>
            </div>
            <p className={`flex items-center gap-2 text-sm ${isSellingFast(event) ? 'font-semibold text-flame' : 'text-muted'}`}>
              <SeatIcon size={18} />
              {event.seats_available} seats left{isSellingFast(event) && ', selling fast'}
            </p>
            <button className="btn-primary w-full !py-3.5 !text-base" disabled={status !== 'open'} onClick={() => onBook(event)}>
              {BUTTON_LABELS[status]}
            </button>
          </div>
        </aside>
      </div>
    </>
  )
}

export default function EventDetailsPage() {
  const { id } = useParams()
  const [selected, setSelected] = useState(null)
  const state = useAsync(() => api.getEvent(id), id)

  return (
    <>
      <AsyncContent state={state}>
        {(event) => <Details event={event} onBook={setSelected} />}
      </AsyncContent>
      {state.error && <div className="container-x pb-10"><Link to="/" className="font-semibold text-sun hover:underline">Back to all events</Link></div>}
      {selected && <BookingModal event={selected} onClose={() => setSelected(null)} onBooked={state.reload} />}
    </>
  )
}
