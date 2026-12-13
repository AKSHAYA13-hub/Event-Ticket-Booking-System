import { useState } from 'react'
import { api, errorMessage } from '../api/client'
import EventForm from '../components/EventForm'
import { Alert, AsyncContent, EmptyState } from '../components/Feedback'
import { PlusIcon } from '../components/Icons'
import { useAsync } from '../hooks/useAsync'
import { useNow } from '../hooks/useNow'
import { eventImage } from '../utils/eventMeta'
import { formatDateTime, formatMoney } from '../utils/format'

function Stat({ label, value }) {
  return (
    <div className="card p-5">
      <p className="text-xs font-semibold tracking-wider text-muted uppercase">{label}</p>
      <p className="mt-1 font-display text-3xl font-extrabold gradient-text">{value}</p>
    </div>
  )
}

function AdminEventRow({ event, onEdit, onAddSeats, onDelete }) {
  const [seats, setSeats] = useState('')
  const [confirming, setConfirming] = useState(false)
  const past = new Date(event.date_time).getTime() <= useNow()

  const addSeats = (e) => {
    e.preventDefault()
    onAddSeats(Number(seats))
    setSeats('')
  }

  return (
    <li className="card card-lift flex flex-col overflow-hidden sm:flex-row">
      <img src={eventImage(event)} alt="" loading="lazy" className="h-28 w-full object-cover sm:h-auto sm:w-40" />
      <div className="flex min-w-0 flex-1 flex-col gap-4 p-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-xl font-bold break-words">{event.name}</h2>
            {past && <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-muted">Past</span>}
            {event.seats_available === 0 && !past && <span className="rounded-full bg-red-500/20 px-2.5 py-0.5 text-xs font-semibold text-red-300">Sold out</span>}
          </div>
          <p className="mt-1 text-sm text-muted">
            {event.code}, {event.venue}, {formatDateTime(event.date_time)}
          </p>
          <p className="text-sm"><strong className="text-sun">{formatMoney(event.ticket_price)}</strong>, {event.seats_available} seats available</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button className="btn-secondary" aria-label={`Edit ${event.name}`} onClick={onEdit}>Edit</button>
          <form onSubmit={addSeats} className="flex gap-2">
            <input className="input w-24 !py-2" type="number" min="1" step="1" required placeholder="Seats"
              aria-label={`Seats to add to ${event.name}`} value={seats} onChange={(e) => setSeats(e.target.value)} />
            <button className="btn-secondary" aria-label={`Add seats to ${event.name}`}>Add seats</button>
          </form>
          {confirming ? (
            <span className="flex gap-2">
              <button className="btn-danger" onClick={() => { setConfirming(false); onDelete() }}>Yes, delete it</button>
              <button className="btn-secondary" onClick={() => setConfirming(false)}>Keep it</button>
            </span>
          ) : (
            <button className="btn-danger" aria-label={`Delete ${event.name}`} onClick={() => setConfirming(true)}>Delete</button>
          )}
        </div>
      </div>
    </li>
  )
}

export default function AdminPage() {
  const events = useAsync(() => api.listEvents(true))
  const [editing, setEditing] = useState(null) // null = closed, 'new', or an event
  const [notice, setNotice] = useState({ kind: 'success', text: '' })
  const [filter, setFilter] = useState('')
  const now = useNow()

  const finish = (text) => {
    setNotice({ kind: 'success', text })
    setEditing(null)
    events.reload()
  }

  const run = async (action, success) => {
    try {
      await action()
      finish(success)
    } catch (failure) {
      setNotice({ kind: 'error', text: errorMessage(failure) })
    }
  }

  // Errors are left to EventForm so they appear next to the fields.
  const save = async (values) => {
    if (editing === 'new') await api.createEvent(values)
    else await api.updateEvent(editing.id, values)
    finish(editing === 'new' ? 'Event created.' : 'Event updated.')
  }

  return (
    <div className="container-x space-y-8 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Admin dashboard</p>
          <h1 className="mt-1 font-display text-4xl font-extrabold">Manage events</h1>
        </div>
        <button className="btn-primary" onClick={() => setEditing('new')}><PlusIcon size={16} />New event</button>
      </div>
      <Alert kind={notice.kind}>{notice.text}</Alert>
      {editing && (
        <EventForm key={editing === 'new' ? 'new' : editing.id} event={editing === 'new' ? null : editing}
          onSubmit={save} onCancel={() => setEditing(null)} />
      )}
      <AsyncContent state={events}>
        {(list) => {
          if (list.length === 0) return <EmptyState title="No events yet">Create the first one with "New event".</EmptyState>
          const upcoming = list.filter((event) => new Date(event.date_time).getTime() > now)
          const shown = list.filter((event) => `${event.name} ${event.code}`.toLowerCase().includes(filter.trim().toLowerCase()))
          return (
            <>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <Stat label="Total events" value={list.length} />
                <Stat label="Upcoming" value={upcoming.length} />
                <Stat label="Seats on sale" value={upcoming.reduce((sum, event) => sum + event.seats_available, 0).toLocaleString('en-IN')} />
                <Stat label="Sold out" value={upcoming.filter((event) => event.seats_available === 0).length} />
              </div>
              <input className="input w-full max-w-md" type="search" placeholder="Filter by name or code"
                aria-label="Filter events by name or code" value={filter} onChange={(e) => setFilter(e.target.value)} />
              {shown.length === 0 ? (
                <EmptyState title="No events match that filter">Clear the filter to see every event.</EmptyState>
              ) : (
                <ul className="grid gap-5 xl:grid-cols-2">
                  {shown.map((event) => (
                    <AdminEventRow key={event.id} event={event}
                      onEdit={() => setEditing(event)}
                      onAddSeats={(seats) => run(() => api.addSeats(event.id, seats), 'Seats added.')}
                      onDelete={() => run(() => api.deleteEvent(event.id), 'Event deleted.')} />
                  ))}
                </ul>
              )}
            </>
          )
        }}
      </AsyncContent>
    </div>
  )
}
