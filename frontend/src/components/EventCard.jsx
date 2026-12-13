import { Link } from 'react-router-dom'
import { useNow } from '../hooks/useNow'
import { dateParts, eventStatus, formatDateTime, formatMoney, isSellingFast } from '../utils/format'
import { categoryColor, eventImage } from '../utils/eventMeta'
import { ArrowIcon, CalendarIcon, PinIcon, SeatIcon } from './Icons'

const BUTTON_LABELS = { open: 'Book Now', soldOut: 'Sold out', started: 'Already started' }

export function CategoryBadge({ category }) {
  return (
    <span className="badge">
      <span className="size-2 rounded-full" style={{ backgroundColor: categoryColor(category) }} />
      {category}
    </span>
  )
}

function DateChip({ value }) {
  const { day, month } = dateParts(value)
  return (
    <span className="flex w-14 flex-col items-center rounded-xl border border-white/15 bg-night/80 py-1.5 backdrop-blur">
      <span className="font-display text-xl leading-none font-extrabold text-sun">{day}</span>
      <span className="text-[11px] font-semibold tracking-wider text-muted uppercase">{month}</span>
    </span>
  )
}

function Seats({ event }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-sm ${isSellingFast(event) ? 'font-semibold text-flame' : 'text-muted'}`}>
      <SeatIcon size={16} />
      {event.seats_available} seats left
    </span>
  )
}

/** A wide banner used for the lead featured event. */
function Banner({ event, status, onBook }) {
  return (
    <article className="group card-lift relative isolate flex min-h-[380px] overflow-hidden rounded-3xl border border-line">
      <img src={eventImage(event)} alt="" className="absolute inset-0 -z-20 size-full object-cover transition duration-700 group-hover:scale-105" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/70 to-night/10 sm:bg-gradient-to-r sm:from-night sm:via-night/70 sm:to-transparent" />
      <div className="mt-auto flex w-full flex-col gap-4 p-6 sm:max-w-xl sm:p-10">
        <div className="flex items-center gap-3">
          <CategoryBadge category={event.category} />
          <span className="eyebrow">Featured</span>
        </div>
        <h2 className="font-display text-3xl leading-tight font-extrabold break-words sm:text-4xl">
          <Link to={`/events/${event.id}`} className="hover:text-sun">{event.name}</Link>
        </h2>
        <p className="flex flex-col gap-1.5 text-sm text-ink/85">
          <span className="flex items-center gap-2"><CalendarIcon size={16} className="text-sun" />{formatDateTime(event.date_time)}</span>
          <span className="flex items-center gap-2"><PinIcon size={16} className="text-sun" />{event.venue}</span>
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 pt-1">
          <span className="font-display text-2xl font-extrabold">{formatMoney(event.ticket_price)}</span>
          <Seats event={event} />
          <span className="ml-auto flex gap-2">
            <Link to={`/events/${event.id}`} className="btn-secondary">Details</Link>
            <button className="btn-primary" disabled={status !== 'open'} onClick={() => onBook(event)}>{BUTTON_LABELS[status]}</button>
          </span>
        </div>
      </div>
    </article>
  )
}

export default function EventCard({ event, onBook, variant = 'card' }) {
  const status = eventStatus(event, useNow())
  if (variant === 'banner') return <Banner event={event} status={status} onBook={onBook} />

  return (
    <article className="group card card-lift flex flex-col overflow-hidden">
      <Link to={`/events/${event.id}`} className="relative block aspect-[16/9] overflow-hidden" aria-label={`View ${event.name}`} tabIndex={-1}>
        <img src={eventImage(event)} alt="" loading="lazy" className="size-full object-cover transition duration-700 group-hover:scale-110" />
        <span className="absolute inset-0 bg-gradient-to-t from-surface/90 via-transparent to-transparent" />
        <span className="absolute top-3 left-3"><CategoryBadge category={event.category} /></span>
        <span className="absolute top-3 right-3"><DateChip value={event.date_time} /></span>
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <h2 className="font-display text-xl leading-snug font-bold break-words">
          <Link to={`/events/${event.id}`} className="transition hover:text-sun">{event.name}</Link>
        </h2>
        <p className="flex flex-col gap-1.5 text-sm text-muted">
          <span className="flex items-start gap-2"><CalendarIcon size={16} className="mt-0.5 shrink-0 text-sun" />{formatDateTime(event.date_time)}</span>
          <span className="flex items-start gap-2 break-words"><PinIcon size={16} className="mt-0.5 shrink-0 text-sun" />{event.venue}</span>
        </p>
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-4">
          <p className="flex flex-col gap-1">
            <span className="font-display text-xl font-extrabold">{formatMoney(event.ticket_price)}</span>
            <Seats event={event} />
          </p>
          <button className="btn-primary" disabled={status !== 'open'} onClick={() => onBook(event)}>
            {BUTTON_LABELS[status]}
            {status === 'open' && <ArrowIcon size={16} />}
          </button>
        </div>
      </div>
    </article>
  )
}
