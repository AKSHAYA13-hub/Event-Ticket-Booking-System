import { useState } from 'react'
import { api } from '../api/client'
import BookingModal from '../components/BookingModal'
import EventCard from '../components/EventCard'
import { AsyncContent, EmptyState } from '../components/Feedback'
import SearchFilters from '../components/SearchFilters'
import { useAsync } from '../hooks/useAsync'
import { buildSearchParams } from '../utils/format'

const base = import.meta.env.BASE_URL
const HERO_STACK = [
  { src: `${base}events/technology-1.svg`, style: { '--tilt': '-7deg' }, className: 'left-0 top-10 w-60' },
  { src: `${base}events/music-1.svg`, style: { '--tilt': '3deg', animationDelay: '-2s' }, className: 'left-24 top-0 w-72 z-10' },
  { src: `${base}events/theatre-2.svg`, style: { '--tilt': '8deg', animationDelay: '-4s' }, className: 'left-40 top-44 w-64 z-20' },
]
const FEATURED_COUNT = 3

function SectionHeading({ id, eyebrow, title, children }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={id} className="mt-1 font-display text-3xl font-extrabold sm:text-4xl">{title}</h2>
      </div>
      {children}
    </div>
  )
}

function Hero({ onSearch }) {
  return (
    <section className="relative isolate overflow-hidden border-b border-line">
      <div className="absolute inset-0 -z-10 opacity-[0.07]" style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '48px 48px' }} />
      <div className="container-x grid grid-cols-1 items-center gap-10 py-12 sm:py-20 lg:grid-cols-5">
        <div className="reveal min-w-0 space-y-6 lg:col-span-3">
          <p className="eyebrow">Hyderabad live events</p>
          <h1 className="font-display text-4xl leading-[1.08] font-extrabold tracking-tight sm:text-6xl">
            Discover Events.<br /><span className="gradient-text">Create Memories.</span>
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-muted">
            From music festivals and tech summits to cricket nights and hands-on workshops. Find what is on, pick your seats and book in seconds.
          </p>
          <div className="pt-2"><SearchFilters onSearch={onSearch} /></div>
        </div>
        <div className="relative hidden h-[420px] lg:col-span-2 lg:block" aria-hidden="true">
          <div className="absolute top-1/2 left-1/2 size-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet/40 blur-3xl" />
          {HERO_STACK.map((card) => (
            <img key={card.src} src={card.src} alt="" style={card.style}
              className={`animate-float absolute aspect-[16/10] rounded-2xl border border-white/15 object-cover shadow-2xl shadow-black/50 ${card.className}`} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default function EventsPage() {
  const [params, setParams] = useState({})
  const [selected, setSelected] = useState(null)
  const searching = Object.keys(params).length > 0
  const events = useAsync(() => (searching ? api.searchEvents(params) : api.listEvents()), JSON.stringify(params))

  const empty = (
    <EmptyState title={searching ? 'No events match your search' : 'No upcoming events yet'}>
      {searching ? 'Try removing a filter or searching for something else.' : 'Check back soon.'}
    </EmptyState>
  )

  return (
    <>
      <Hero onSearch={(filters) => setParams(buildSearchParams(filters))} />
      <div className="container-x space-y-16 py-14" id="events">
        <AsyncContent state={events}>
          {(list) => {
            if (list.length === 0) return empty
            if (searching) {
              return (
                <section>
                  <SectionHeading eyebrow="Search results" title={`${list.length} ${list.length === 1 ? 'event' : 'events'} found`} />
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {list.map((event) => <EventCard key={event.id} event={event} onBook={setSelected} />)}
                  </div>
                </section>
              )
            }
            const [lead, ...otherFeatured] = list.slice(0, FEATURED_COUNT)
            const upcoming = list.slice(FEATURED_COUNT)
            return (
              <>
                <section aria-labelledby="featured-title">
                  <SectionHeading id="featured-title" eyebrow="Don't miss" title="Featured events" />
                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="md:col-span-2"><EventCard variant="banner" event={lead} onBook={setSelected} /></div>
                    {otherFeatured.map((event) => <EventCard key={event.id} event={event} onBook={setSelected} />)}
                  </div>
                </section>
                {upcoming.length > 0 && (
                  <section aria-labelledby="upcoming-title">
                    <SectionHeading id="upcoming-title" eyebrow="Coming up" title="Upcoming events">
                      <span className="text-sm text-muted">{list.length} events on sale</span>
                    </SectionHeading>
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                      {upcoming.map((event) => <EventCard key={event.id} event={event} onBook={setSelected} />)}
                    </div>
                  </section>
                )}
              </>
            )
          }}
        </AsyncContent>
      </div>
      {selected && <BookingModal event={selected} onClose={() => setSelected(null)} onBooked={events.reload} />}
    </>
  )
}
