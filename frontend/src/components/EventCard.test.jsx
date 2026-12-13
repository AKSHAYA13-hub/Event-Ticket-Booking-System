import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { DAY, makeEvent, renderWithApp } from '../test/helpers'
import EventCard from './EventCard'

describe('EventCard', () => {
  it('lets the user book an open event', async () => {
    const onBook = vi.fn()
    const event = makeEvent()
    renderWithApp(<EventCard event={event} onBook={onBook} />)

    await userEvent.click(screen.getByRole('button', { name: /book/i }))

    expect(onBook).toHaveBeenCalledWith(event)
  })

  it.each([
    ['Sold out', { seats_available: 0 }],
    ['Already started', { date_time: new Date(Date.now() - DAY).toISOString() }],
  ])('disables booking: %s', (label, overrides) => {
    renderWithApp(<EventCard event={makeEvent(overrides)} onBook={() => {}} />)

    expect(screen.getByRole('button', { name: label })).toBeDisabled()
  })
})
