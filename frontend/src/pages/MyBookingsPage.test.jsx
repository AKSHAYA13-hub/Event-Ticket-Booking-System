import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { api } from '../api/client'
import { makeEvent, renderWithApp } from '../test/helpers'
import MyBookingsPage from './MyBookingsPage'

const booking = (overrides) => ({
  id: 1, tickets: 2, total_price: 1000, booked_at: new Date().toISOString(),
  status: 'confirmed', can_cancel: true, event: makeEvent(), ...overrides,
})

describe('MyBookingsPage', () => {
  it('offers cancel only where allowed, and asks before cancelling', async () => {
    vi.spyOn(api, 'myBookings').mockResolvedValue([
      booking(), booking({ id: 2, status: 'cancelled', can_cancel: false }),
    ])
    const cancel = vi.spyOn(api, 'cancelBooking').mockResolvedValue({})
    renderWithApp(<MyBookingsPage />)

    const buttons = await screen.findAllByRole('button', { name: 'Cancel booking' })
    expect(buttons).toHaveLength(1)
    await userEvent.click(buttons[0])
    expect(cancel).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Yes, cancel it' }))

    expect(cancel).toHaveBeenCalledWith(1)
    expect(await screen.findByRole('status')).toHaveTextContent('Booking cancelled')
  })
})
