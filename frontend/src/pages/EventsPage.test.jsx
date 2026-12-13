import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { api } from '../api/client'
import { makeEvent, renderWithApp } from '../test/helpers'
import EventsPage from './EventsPage'

describe('EventsPage', () => {
  it('lists upcoming events and searches with filters', async () => {
    vi.spyOn(api, 'listEvents').mockResolvedValue([makeEvent()])
    const search = vi.spyOn(api, 'searchEvents').mockResolvedValue([])
    renderWithApp(<EventsPage />)

    expect(await screen.findByText('Rock Night')).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Venue'), 'hall')
    await userEvent.click(screen.getByRole('button', { name: 'Search' }))

    expect(search).toHaveBeenCalledWith({ venue: 'hall' })
    expect(await screen.findByText(/no events match/i)).toBeInTheDocument()
  })

  it('can filter by a category outside the suggested list', async () => {
    vi.spyOn(api, 'listEvents').mockResolvedValue([])
    const search = vi.spyOn(api, 'searchEvents').mockResolvedValue([])
    renderWithApp(<EventsPage />)

    await userEvent.type(screen.getByLabelText('Category'), 'comedy')
    await userEvent.click(screen.getByRole('button', { name: 'Search' }))

    expect(search).toHaveBeenCalledWith({ category: 'comedy' })
  })

  it('searches by category chip', async () => {
    vi.spyOn(api, 'listEvents').mockResolvedValue([makeEvent()])
    const search = vi.spyOn(api, 'searchEvents').mockResolvedValue([makeEvent({ category: 'Music' })])
    renderWithApp(<EventsPage />)

    await userEvent.click(await screen.findByRole('button', { name: 'Music' }))

    expect(search).toHaveBeenCalledWith({ category: 'Music' })
    expect(await screen.findByText('1 event found')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Music' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('searches by event name from the hero search bar', async () => {
    vi.spyOn(api, 'listEvents').mockResolvedValue([])
    const search = vi.spyOn(api, 'searchEvents').mockResolvedValue([])
    renderWithApp(<EventsPage />)

    await userEvent.type(screen.getByLabelText('Event name'), 'cricket')
    await userEvent.click(screen.getByRole('button', { name: 'Search' }))

    expect(search).toHaveBeenCalledWith({ name: 'cricket' })
  })

  it('splits events into featured and upcoming without repeating any', async () => {
    const events = [1, 2, 3, 4, 5].map((id) => makeEvent({ id, code: `E-${id}`, name: `Show ${id}` }))
    vi.spyOn(api, 'listEvents').mockResolvedValue(events)
    renderWithApp(<EventsPage />)

    expect(await screen.findByRole('heading', { name: 'Featured events' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Upcoming events' })).toBeInTheDocument()
    for (const event of events) expect(screen.getAllByText(event.name)).toHaveLength(1)
  })

  it('shows a load error with a retry', async () => {
    vi.spyOn(api, 'listEvents').mockRejectedValue({})
    renderWithApp(<EventsPage />)

    expect(await screen.findByRole('alert')).toHaveTextContent(/cannot reach/i)
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })
})
