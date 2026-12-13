import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api/client'
import BookingModal from '../components/BookingModal'
import EventCard from '../components/EventCard'
import { AsyncContent } from '../components/Feedback'
import { useAsync } from '../hooks/useAsync'

export default function EventDetailsPage() {
  const { id } = useParams()
  const [selected, setSelected] = useState(null)
  const state = useAsync(() => api.getEvent(id), id)

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link to="/" className="text-sm font-semibold underline">Back to all events</Link>
      <AsyncContent state={state}>
        {(event) => (
          <>
            <EventCard event={event} onBook={setSelected} />
            <dl className="grid grid-cols-2 gap-4 rounded-2xl bg-white p-5">
              <dt className="text-ink/60">Event code</dt><dd>{event.code}</dd>
              <dt className="text-ink/60">Venue</dt><dd>{event.venue}</dd>
              <dt className="text-ink/60">Category</dt><dd className="capitalize">{event.category}</dd>
            </dl>
          </>
        )}
      </AsyncContent>
      {selected && <BookingModal event={selected} onClose={() => setSelected(null)} onBooked={state.reload} />}
    </div>
  )
}
