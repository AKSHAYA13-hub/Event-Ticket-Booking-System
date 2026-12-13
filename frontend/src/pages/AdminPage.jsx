import { useState } from 'react'
import { api, errorMessage } from '../api/client'
import EventForm from '../components/EventForm'
import { Alert, AsyncContent, EmptyState } from '../components/Feedback'
import { useAsync } from '../hooks/useAsync'
import { formatDateTime, formatMoney } from '../utils/format'

function AdminEventRow({ event, onEdit, onAddSeats, onDelete }) {
  const [seats, setSeats] = useState('')
  const [confirming, setConfirming] = useState(false)

  const addSeats = (e) => {
    e.preventDefault()
    onAddSeats(Number(seats))
    setSeats('')
  }

  return (
    <li className="space-y-3 rounded-2xl bg-white p-5 shadow-lg shadow-ink/10">
      <div>
        <h2 className="font-display text-xl font-bold break-words">{event.name}</h2>
        <p className="text-sm text-ink/70">
          {event.code}, {event.venue}, {formatDateTime(event.date_time)}
        </p>
        <p className="text-sm">{formatMoney(event.ticket_price)}, {event.seats_available} seats available</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button className="btn-secondary" aria-label={`Edit ${event.name}`} onClick={onEdit}>Edit</button>
        <form onSubmit={addSeats} className="flex gap-2">
          <input className="input w-24" type="number" min="1" step="1" required placeholder="Seats"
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
    </li>
  )
}

export default function AdminPage() {
  const events = useAsync(() => api.listEvents(true))
  const [editing, setEditing] = useState(null) // null = closed, 'new', or an event
  const [notice, setNotice] = useState({ kind: 'success', text: '' })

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
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-extrabold">Manage events</h1>
        <button className="btn-primary" onClick={() => setEditing('new')}>New event</button>
      </div>
      <Alert kind={notice.kind}>{notice.text}</Alert>
      {editing && (
        <EventForm key={editing === 'new' ? 'new' : editing.id} event={editing === 'new' ? null : editing}
          onSubmit={save} onCancel={() => setEditing(null)} />
      )}
      <AsyncContent state={events}>
        {(list) => list.length === 0 ? (
          <EmptyState title="No events yet">Create the first one with "New event".</EmptyState>
        ) : (
          <ul className="grid gap-4 lg:grid-cols-2">
            {list.map((event) => (
              <AdminEventRow key={event.id} event={event}
                onEdit={() => setEditing(event)}
                onAddSeats={(seats) => run(() => api.addSeats(event.id, seats), 'Seats added.')}
                onDelete={() => run(() => api.deleteEvent(event.id), 'Event deleted.')} />
            ))}
          </ul>
        )}
      </AsyncContent>
    </div>
  )
}
