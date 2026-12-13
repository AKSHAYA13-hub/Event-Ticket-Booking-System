import { useState } from 'react'

export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre']
const EMPTY = { name: '', venue: '', category: '', date_from: '', date_to: '', min_price: '', max_price: '' }
const FIELDS = [
  ['name', 'Event name', 'text'], ['venue', 'Venue', 'text'], ['category', 'Category', 'select'],
  ['date_from', 'From date', 'date'], ['date_to', 'To date', 'date'],
  ['min_price', 'Min price', 'number'], ['max_price', 'Max price', 'number'],
]

export default function SearchFilters({ onSearch }) {
  const [filters, setFilters] = useState(EMPTY)
  const set = (key) => (e) => setFilters({ ...filters, [key]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    onSearch(filters)
  }
  const clear = () => {
    setFilters(EMPTY)
    onSearch(EMPTY)
  }

  return (
    <form onSubmit={submit} className="grid gap-3 rounded-2xl bg-white p-4 shadow-lg shadow-ink/10 sm:grid-cols-2 lg:grid-cols-4">
      {FIELDS.map(([key, label, type]) => (
        <label key={key} className="field">
          {label}
          {type === 'select' ? (
            <select value={filters[key]} onChange={set(key)}>
              <option value="">All categories</option>
              {CATEGORIES.map((item) => <option key={item} value={item} className="capitalize">{item}</option>)}
            </select>
          ) : (
            <input type={type} min={type === 'number' ? 0 : undefined} value={filters[key]} onChange={set(key)} />
          )}
        </label>
      ))}
      <div className="flex items-end gap-2">
        <button className="btn-primary flex-1">Search</button>
        <button type="button" className="btn-secondary" onClick={clear}>Clear</button>
      </div>
    </form>
  )
}
