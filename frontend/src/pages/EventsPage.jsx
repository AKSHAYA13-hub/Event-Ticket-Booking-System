import { useState } from 'react'
import { api } from '../api/client'
import BookingModal from '../components/BookingModal'
import EventCard from '../components/EventCard'
import { AsyncContent, EmptyState } from '../components/Feedback'
import SearchFilters from '../components/SearchFilters'
import { useAsync } from '../hooks/useAsync'
import { buildSearchParams } from '../utils/format'

export default function EventsPage() {
  const [params, setParams] = useState({})
  const [selected, setSelected] = useState(null)
  const searching = Object.keys(params).length > 0
  const events = useAsync(() => (searching ? api.searchEvents(params) : api.listEvents()), JSON.stringify(params))

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-extrabold sm:text-4xl">Find your next night out</h1>
      <SearchFilters onSearch={(filters) => setParams(buildSearchParams(filters))} />
      <AsyncContent state={events}>
        {(list) => list.length === 0 ? (
          <EmptyState title={searching ? 'No events match your search' : 'No upcoming events yet'}>
            {searching ? 'Try removing a filter.' : 'Check back soon.'}
          </EmptyState>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {list.map((event) => <EventCard key={event.id} event={event} onBook={setSelected} />)}
          </div>
        )}
      </AsyncContent>
      {selected && <BookingModal event={selected} onClose={() => setSelected(null)} onBooked={events.reload} />}
    </div>
  )
}
