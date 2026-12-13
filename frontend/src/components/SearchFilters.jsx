import { useState } from 'react'
import { CATEGORIES } from '../utils/eventMeta'
import { FilterIcon, SearchIcon } from './Icons'

const EMPTY = { name: '', venue: '', category: '', date_from: '', date_to: '', min_price: '', max_price: '' }
const FIELDS = [
  ['venue', 'Venue', 'text'], ['category', 'Category', 'text'],
  ['date_from', 'From date', 'date'], ['date_to', 'To date', 'date'],
  ['min_price', 'Min price', 'number'], ['max_price', 'Max price', 'number'],
]

/** Search bar, category chips and the advanced filters, all in one form. */
export default function SearchFilters({ onSearch }) {
  const [filters, setFilters] = useState(EMPTY)
  const [showFilters, setShowFilters] = useState(false)
  const set = (key) => (e) => setFilters({ ...filters, [key]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    onSearch(filters)
  }
  const clear = () => {
    setFilters(EMPTY)
    onSearch(EMPTY)
  }
  const pickCategory = (category) => {
    const next = { ...filters, category }
    setFilters(next)
    onSearch(next)
  }
  const active = filters.category.trim().toLowerCase()

  return (
    <form onSubmit={submit} role="search" aria-label="Find events" className="space-y-5">
      <div className="glass flex items-center gap-2 rounded-2xl p-2 shadow-2xl shadow-black/30 focus-within:border-sun/60">
        <SearchIcon size={20} className="ml-3 shrink-0 text-muted" />
        <label htmlFor="event-search" className="sr-only">Event name</label>
        <input id="event-search" type="search" value={filters.name} onChange={set('name')} autoComplete="off"
          placeholder="Search events, e.g. cricket, comedy, AI workshop"
          className="min-w-0 flex-1 bg-transparent px-2 py-3 text-base text-ink outline-none placeholder:text-muted/70" />
        <button className="btn-primary !px-7 !py-3">Search</button>
      </div>

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Categories">
        <button type="button" className="chip" aria-pressed={active === ''} onClick={() => pickCategory('')}>All</button>
        {CATEGORIES.map((category) => (
          <button key={category} type="button" className="chip" aria-pressed={active === category.toLowerCase()} onClick={() => pickCategory(category)}>
            {category}
          </button>
        ))}
        <button type="button" className="btn-ghost ml-auto !px-3 !py-1.5 md:hidden" aria-expanded={showFilters} onClick={() => setShowFilters(!showFilters)}>
          <FilterIcon size={16} /> More filters
        </button>
      </div>

      <div className={`${showFilters ? 'grid' : 'hidden md:grid'} glass gap-3 rounded-2xl p-4 sm:grid-cols-2 lg:grid-cols-4`}>
        {FIELDS.map(([key, label, type]) => (
          <label key={key} className="field">
            {label}
            <input type={type} min={type === 'number' ? 0 : undefined} value={filters[key]} onChange={set(key)}
              list={key === 'category' ? 'category-filter' : undefined} />
          </label>
        ))}
        <datalist id="category-filter">{CATEGORIES.map((item) => <option key={item} value={item} />)}</datalist>
        <div className="flex items-end gap-2 sm:col-span-2">
          <button type="button" className="btn-secondary" onClick={clear}>Clear</button>
        </div>
      </div>
    </form>
  )
}
