import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { api } from '../api/client'
import { DAY, makeEvent, renderWithApp } from '../test/helpers'
import EventDetailsPage from './EventDetailsPage'

const open = () => renderWithApp(<EventDetailsPage />, { path: '/events/1', route: '/events/:id' })

describe('EventDetailsPage', () => {
  it('shows the event and opens the booking dialog', async () => {
    vi.spyOn(api, 'getEvent').mockResolvedValue(makeEvent())
    open()

    expect(await screen.findByRole('heading', { name: 'Rock Night', level: 1 })).toBeInTheDocument()
    expect(screen.getByText('ROCK-1')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Book Now' }))

    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('disables booking once the event has started', async () => {
    vi.spyOn(api, 'getEvent').mockResolvedValue(makeEvent({ date_time: new Date(Date.now() - DAY).toISOString() }))
    open()

    expect(await screen.findByRole('button', { name: 'Already started' })).toBeDisabled()
  })

  it('shows an error with a way back', async () => {
    vi.spyOn(api, 'getEvent').mockRejectedValue({ response: { data: { detail: 'Event not found' } } })
    open()

    expect(await screen.findByRole('alert')).toHaveTextContent('Event not found')
    expect(screen.getAllByRole('link', { name: /back to all events/i }).length).toBeGreaterThan(0)
  })
})
