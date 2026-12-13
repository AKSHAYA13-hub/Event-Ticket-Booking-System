import { useState } from 'react'
import { errorMessage } from '../api/client'
import { CATEGORIES } from '../utils/eventMeta'
import { toLocalInput } from '../utils/format'
import { Alert } from './Feedback'

const FIELDS = [
  ['code', 'Event code', 'text'], ['name', 'Name', 'text'], ['venue', 'Venue', 'text'], ['category', 'Category', 'text'],
  ['date_time', 'Date and time', 'datetime-local'], ['ticket_price', 'Ticket price', 'number'],
  ['seats_available', 'Seats available', 'number'],
]

function toValues(event) {
  return Object.fromEntries(FIELDS.map(([key]) => {
    if (!event) return [key, '']
    return [key, key === 'date_time' ? toLocalInput(event[key]) : String(event[key])]
  }))
}

function toPayload(key, value) {
  if (key === 'date_time') return new Date(value).toISOString()
  if (key === 'ticket_price' || key === 'seats_available') return Number(value)
  return value.trim()
}

function validate(values, changed) {
  if (Object.values(values).some((value) => !value.trim())) return 'Fill in every field.'
  if (Number(values.ticket_price) < 0) return 'Ticket price cannot be negative.'
  const seats = Number(values.seats_available)
  if (!Number.isInteger(seats) || seats < 0) return 'Seats must be a whole number, 0 or more.'
  if (changed.includes('date_time') && new Date(values.date_time) <= new Date()) return 'Pick a date and time in the future.'
  return ''
}

/** Creates an event, or edits `event` by sending only what changed. */
export default function EventForm({ event, onSubmit, onCancel }) {
  const [initial] = useState(() => toValues(event))
  const [values, setValues] = useState(initial)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const changed = FIELDS.map(([key]) => key).filter((key) => values[key] !== initial[key])
    const problem = validate(values, changed)
    setError(problem)
    if (problem) return
    if (event && changed.length === 0) return onCancel()
    setBusy(true)
    try {
      await onSubmit(Object.fromEntries(changed.map((key) => [key, toPayload(key, values[key])])))
    } catch (failure) {
      setError(errorMessage(failure))
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="card animate-pop grid gap-4 p-6 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <p className="eyebrow">{event ? 'Editing' : 'Create'}</p>
        <h2 className="font-display text-2xl font-bold">{event ? `Edit ${event.name}` : 'New event'}</h2>
      </div>
      {FIELDS.map(([key, label, type]) => (
        <label key={key} className="field">
          {label}
          <input type={type} value={values[key]} list={key === 'category' ? 'categories' : undefined}
            min={type === 'number' ? 0 : undefined}
            onChange={(e) => setValues({ ...values, [key]: e.target.value })} />
        </label>
      ))}
      <datalist id="categories">{CATEGORIES.map((item) => <option key={item} value={item} />)}</datalist>
      <div className="space-y-3 sm:col-span-2">
        <Alert>{error}</Alert>
        <div className="flex justify-end gap-3">
          <button type="button" className="btn-secondary" onClick={onCancel}>Discard</button>
          <button className="btn-primary" disabled={busy}>{event ? 'Save changes' : 'Create event'}</button>
        </div>
      </div>
    </form>
  )
}
